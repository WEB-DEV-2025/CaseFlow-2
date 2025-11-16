import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: cases, error: fetchError } = await supabase
      .from("cases")
      .select("id, severity_score, status, created_at, aging_factor")
      .in("status", ["pending", "in_progress"]);

    if (fetchError) throw fetchError;

    const updates = [];
    const now = new Date();

    for (const caseItem of cases || []) {
      const createdDate = new Date(caseItem.created_at);
      const daysSinceCreation = Math.floor(
        (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      let agingFactor = 0;
      
      if (daysSinceCreation > 90) {
        agingFactor = 5;
      } else if (daysSinceCreation > 60) {
        agingFactor = 3;
      } else if (daysSinceCreation > 30) {
        agingFactor = 2;
      } else if (daysSinceCreation > 14) {
        agingFactor = 1;
      } else if (daysSinceCreation > 7) {
        agingFactor = 0.5;
      }

      if (caseItem.aging_factor !== agingFactor) {
        updates.push({
          id: caseItem.id,
          aging_factor: agingFactor,
        });
      }
    }

    if (updates.length > 0) {
      for (const update of updates) {
        await supabase
          .from("cases")
          .update({ aging_factor: update.aging_factor })
          .eq("id", update.id);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        updated: updates.length,
        message: `Updated aging factor for ${updates.length} cases`,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
