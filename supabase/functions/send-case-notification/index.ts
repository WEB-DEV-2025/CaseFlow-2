import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

/**
 * Reusable function to send email notifications
 * Supports multiple email providers via environment variables
 */
async function sendEmailNotification(
  to: string,
  subject: string,
  htmlContent: string
): Promise<{ success: boolean; error?: string }> {
  const emailProvider = Deno.env.get("EMAIL_PROVIDER") || "resend";
  // Default to Resend's test domain for easy testing (no verification needed)
  const fromEmail = Deno.env.get("EMAIL_FROM") || "onboarding@resend.dev";
  const fromName = Deno.env.get("EMAIL_FROM_NAME") || "CaseFlow System";

  try {
    switch (emailProvider.toLowerCase()) {
      case "resend":
        return await sendViaResend(to, subject, htmlContent, fromEmail, fromName);
      
      case "sendgrid":
        return await sendViaSendGrid(to, subject, htmlContent, fromEmail, fromName);
      
      case "mailgun":
        return await sendViaMailgun(to, subject, htmlContent, fromEmail, fromName);
      
      case "smtp":
        return await sendViaSMTP(to, subject, htmlContent, fromEmail, fromName);
      
      default:
        // Fallback: Log email (for development/testing)
        console.log("Email Notification (not sent - no provider configured):", {
          to,
          subject,
          html: htmlContent.substring(0, 200) + "...",
        });
        return { success: true };
    }
  } catch (error: any) {
    console.error("Email sending error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Send email via Resend API
 */
async function sendViaResend(
  to: string,
  subject: string,
  htmlContent: string,
  fromEmail: string,
  fromName: string
): Promise<{ success: boolean; error?: string }> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    throw new Error("RESEND_API_KEY environment variable is not set");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${fromName} <${fromEmail}>`,
      to: [to],
      subject,
      html: htmlContent,
    }),
  });

  const responseData = await response.json();

  if (!response.ok) {
    console.error("Resend API error response:", responseData);
    throw new Error(`Resend API error (${response.status}): ${JSON.stringify(responseData)}`);
  }

  console.log("Resend email sent successfully:", responseData);
  return { success: true };
}

/**
 * Send email via SendGrid API
 */
async function sendViaSendGrid(
  to: string,
  subject: string,
  htmlContent: string,
  fromEmail: string,
  fromName: string
): Promise<{ success: boolean; error?: string }> {
  const apiKey = Deno.env.get("SENDGRID_API_KEY");
  if (!apiKey) {
    throw new Error("SENDGRID_API_KEY environment variable is not set");
  }

  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: fromEmail, name: fromName },
      subject,
      content: [{ type: "text/html", value: htmlContent }],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`SendGrid API error: ${error}`);
  }

  return { success: true };
}

/**
 * Send email via Mailgun API
 */
async function sendViaMailgun(
  to: string,
  subject: string,
  htmlContent: string,
  fromEmail: string,
  fromName: string
): Promise<{ success: boolean; error?: string }> {
  const apiKey = Deno.env.get("MAILGUN_API_KEY");
  const domain = Deno.env.get("MAILGUN_DOMAIN");
  
  if (!apiKey || !domain) {
    throw new Error("MAILGUN_API_KEY and MAILGUN_DOMAIN environment variables are required");
  }

  const formData = new FormData();
  formData.append("from", `${fromName} <${fromEmail}>`);
  formData.append("to", to);
  formData.append("subject", subject);
  formData.append("html", htmlContent);

  const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${btoa(`api:${apiKey}`)}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Mailgun API error: ${error}`);
  }

  return { success: true };
}

/**
 * Send email via SMTP (using a simple HTTP-to-SMTP service or webhook)
 * Note: For direct SMTP, you'd need a Deno SMTP library
 */
async function sendViaSMTP(
  to: string,
  subject: string,
  htmlContent: string,
  fromEmail: string,
  fromName: string
): Promise<{ success: boolean; error?: string }> {
  // This is a placeholder - for actual SMTP, you'd use a library like deno-smtp
  // For now, we'll use a webhook-based approach if SMTP_WEBHOOK_URL is set
  const webhookUrl = Deno.env.get("SMTP_WEBHOOK_URL");
  
  if (webhookUrl) {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, subject, html: htmlContent, from: fromEmail, fromName }),
    });
    
    if (!response.ok) {
      throw new Error("SMTP webhook failed");
    }
    return { success: true };
  }
  
  throw new Error("SMTP configuration not provided. Set SMTP_WEBHOOK_URL or use another provider.");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { caseId, caseNumber, updateType, updateData, oldCaseData } = await req.json();

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get case details - support both case ID and case number
    let caseQuery = supabase
      .from("cases")
      .select(`
        *,
        officers (name, rank),
        profiles (full_name, email)
      `);

    if (caseId) {
      caseQuery = caseQuery.eq("id", caseId);
    } else if (caseNumber) {
      caseQuery = caseQuery.eq("case_number", caseNumber);
    } else {
      throw new Error("Either caseId or caseNumber must be provided");
    }

    const { data: caseData, error: caseError } = await caseQuery.single();

    if (caseError) throw caseError;

    // Get user email from auth.users (the login email) - this is the primary source
    const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(caseData.filed_by);
    
    if (authError || !authUser?.user?.email) {
      console.error("Failed to get user email from auth.users:", authError);
      throw new Error(`User email not found for user ID: ${caseData.filed_by}. The email used for login is required.`);
    }

    const userEmail = authUser.user.email; // This is the email the user uses to login
    console.log(`Sending notification to login email: ${userEmail}`);

    // Generate email content based on update type
    let subject = "";
    let htmlContent = "";

    switch (updateType) {
      case "case_created":
        subject = `Case Registered Successfully - ${caseData.case_number}`;
        const createdTimestamp = new Date(caseData.created_at).toLocaleString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short",
        });
        
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
            <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 24px;">CaseFlow - Case Registered</h1>
            </div>
            <div style="padding: 30px; background: #f8fafc;">
              <h2 style="color: #1e293b; margin-top: 0;">Dear ${caseData.profiles?.full_name || 'Citizen'},</h2>
              <p style="color: #475569; font-size: 16px; line-height: 1.6;">
                Your case has been successfully registered in our system. We have received your case and it is now under review.
              </p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #1e40af; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="color: #1e40af; margin-top: 0; font-size: 18px;">Case Information</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; width: 140px;">Case ID:</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${caseData.id}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Case Number:</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${caseData.case_number}</td>
                  </tr>
                  ${caseData.title ? `
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Title:</td>
                    <td style="padding: 8px 0; color: #1e293b;">${caseData.title}</td>
                  </tr>
                  ` : ''}
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Status:</td>
                    <td style="padding: 8px 0; color: #1e293b;">
                      <span style="background: #dbeafe; color: #1e40af; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; text-transform: uppercase;">
                        ${caseData.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Station:</td>
                    <td style="padding: 8px 0; color: #1e293b;">${caseData.station_id}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Registered On:</td>
                    <td style="padding: 8px 0; color: #1e293b;">${createdTimestamp}</td>
                  </tr>
                </table>
              </div>
              
              <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.6;">
                  <strong>✓ Confirmation:</strong> Your case has been successfully registered and assigned a case number. 
                  It is now in our system and will be reviewed by our team. You will receive email notifications for any updates.
                </p>
              </div>
              
              <p style="color: #475569; font-size: 14px; line-height: 1.6;">
                You can track your case progress by logging into the CaseFlow portal using your registered email address.
              </p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #e2e8f0;">
                <p style="color: #64748b; font-size: 12px; margin: 0; line-height: 1.5;">
                  This is an automated message from CaseFlow Case Management System.<br>
                  Please do not reply to this email. For inquiries, please contact your local police station.
                </p>
              </div>
            </div>
          </div>
        `;
        break;

      case "case_updated":
        subject = `Case Updated - ${caseData.case_number}`;
        const updateTimestamp = new Date(caseData.updated_at || new Date().toISOString()).toLocaleString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short",
        });

        // Detect changed fields and get old officer info if needed
        const changedFields: Array<{ field: string; oldValue: any; newValue: any }> = [];
        let oldOfficerName = "Unassigned";
        
        if (oldCaseData) {
          // Check status change
          if (oldCaseData.status !== caseData.status) {
            changedFields.push({
              field: "Status",
              oldValue: oldCaseData.status?.replace(/_/g, ' ').toUpperCase() || 'N/A',
              newValue: caseData.status.replace(/_/g, ' ').toUpperCase(),
            });
          }
          
          // Check officer assignment change
          if (oldCaseData.assigned_officer_id !== caseData.assigned_officer_id) {
            // Try to get old officer name if it was assigned
            if (oldCaseData.assigned_officer_id) {
              try {
                const { data: oldOfficer } = await supabase
                  .from("officers")
                  .select("name, rank")
                  .eq("id", oldCaseData.assigned_officer_id)
                  .single();
                if (oldOfficer) {
                  oldOfficerName = `${oldOfficer.name} (${oldOfficer.rank})`;
                }
              } catch (err) {
                console.warn("Could not fetch old officer details:", err);
                oldOfficerName = "Previously Assigned Officer";
              }
            }
            
            const newOfficerName = caseData.officers 
              ? `${caseData.officers.name} (${caseData.officers.rank})`
              : "Unassigned";
            
            changedFields.push({
              field: "Assigned Officer",
              oldValue: oldOfficerName,
              newValue: newOfficerName,
            });
          }
        } else if (updateData) {
          // Fallback: use updateData if oldCaseData not provided
          if (updateData.status && updateData.status !== caseData.status) {
            changedFields.push({
              field: "Status",
              oldValue: caseData.status.replace(/_/g, ' ').toUpperCase(),
              newValue: updateData.status.replace(/_/g, ' ').toUpperCase(),
            });
          }
          if (updateData.assigned_officer_id !== undefined && updateData.assigned_officer_id !== caseData.assigned_officer_id) {
            const newOfficerName = caseData.officers 
              ? `${caseData.officers.name} (${caseData.officers.rank})`
              : "Unassigned";
            changedFields.push({
              field: "Assigned Officer",
              oldValue: "Previous assignment",
              newValue: newOfficerName,
            });
          }
        }

        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
            <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 24px;">CaseFlow - Case Update Notification</h1>
            </div>
            <div style="padding: 30px; background: #f8fafc;">
              <h2 style="color: #1e293b; margin-top: 0;">Dear ${caseData.profiles?.full_name || 'Citizen'},</h2>
              <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                Your case has been updated. Please review the details below.
              </p>
              
              ${changedFields.length > 0 ? `
              <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #f59e0b; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="color: #92400e; margin-top: 0; font-size: 18px; margin-bottom: 15px;">📋 Update Summary</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  ${changedFields.map(field => `
                    <tr style="border-bottom: 1px solid #fde68a;">
                      <td style="padding: 10px 0; color: #78350f; font-weight: 600; width: 150px; vertical-align: top;">${field.field}:</td>
                      <td style="padding: 10px 0; color: #92400e;">
                        <div style="margin-bottom: 5px;">
                          <span style="color: #78716c; font-size: 13px;">Previous: </span>
                          <span style="text-decoration: line-through; color: #78716c;">${field.oldValue}</span>
                        </div>
                        <div>
                          <span style="color: #78350f; font-size: 13px;">Current: </span>
                          <span style="color: #78350f; font-weight: 600; font-size: 14px;">${field.newValue}</span>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </table>
              </div>
              ` : ''}
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #1e40af; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="color: #1e40af; margin-top: 0; font-size: 18px; margin-bottom: 15px;">📄 Complete Case Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; width: 140px; vertical-align: top;">Case Number:</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${caseData.case_number}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; vertical-align: top;">Case ID:</td>
                    <td style="padding: 8px 0; color: #1e293b; font-size: 13px;">${caseData.id}</td>
                  </tr>
                  ${caseData.title ? `
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; vertical-align: top;">Title:</td>
                    <td style="padding: 8px 0; color: #1e293b;">${caseData.title}</td>
                  </tr>
                  ` : ''}
                  ${caseData.description ? `
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; vertical-align: top;">Description:</td>
                    <td style="padding: 8px 0; color: #1e293b; line-height: 1.6; white-space: pre-wrap;">${caseData.description}</td>
                  </tr>
                  ` : ''}
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; vertical-align: top;">Current Status:</td>
                    <td style="padding: 8px 0; color: #1e293b;">
                      <span style="background: #dbeafe; color: #1e40af; padding: 6px 14px; border-radius: 12px; font-size: 13px; font-weight: 600; text-transform: uppercase; display: inline-block;">
                        ${caseData.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; vertical-align: top;">Station ID:</td>
                    <td style="padding: 8px 0; color: #1e293b;">${caseData.station_id}</td>
                  </tr>
                  ${caseData.officers ? `
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; vertical-align: top;">Assigned Officer:</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 500;">${caseData.officers.name} (${caseData.officers.rank})</td>
                  </tr>
                  ` : `
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; vertical-align: top;">Assigned Officer:</td>
                    <td style="padding: 8px 0; color: #94a3b8;">Not yet assigned</td>
                  </tr>
                  `}
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; vertical-align: top;">Last Updated:</td>
                    <td style="padding: 8px 0; color: #1e293b;">${updateTimestamp}</td>
                  </tr>
                </table>
              </div>
              
              <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.6;">
                  <strong>ℹ️ Next Steps:</strong> You can track your case progress and view all updates by logging into the CaseFlow portal using your registered email address (${userEmail}).
                </p>
              </div>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #e2e8f0;">
                <p style="color: #64748b; font-size: 12px; margin: 0; line-height: 1.5;">
                  This is an automated message from CaseFlow Case Management System.<br>
                  Please do not reply to this email. For inquiries, please contact your local police station.
                </p>
              </div>
            </div>
          </div>
        `;
        break;

      case "session_update":
        subject = `New Session Update - ${caseData.case_number}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
            <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 24px;">CaseFlow - Session Update</h1>
            </div>
            <div style="padding: 30px; background: #f8fafc;">
              <h2 style="color: #1e293b; margin-top: 0;">Dear ${caseData.profiles?.full_name || 'Citizen'},</h2>
              <p style="color: #475569; font-size: 16px; line-height: 1.6;">
                A new session update has been added to your case.
              </p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #1e40af; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="color: #1e40af; margin-top: 0; font-size: 18px;">Case Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600; width: 140px;">Case Number:</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${caseData.case_number}</td>
                  </tr>
                  ${caseData.title ? `
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Title:</td>
                    <td style="padding: 8px 0; color: #1e293b;">${caseData.title}</td>
                  </tr>
                  ` : ''}
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Session Number:</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${updateData.session_number || 'N/A'}</td>
                  </tr>
                  ${updateData.verdict ? `
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-weight: 600;">Verdict:</td>
                    <td style="padding: 8px 0; color: #1e293b;">${updateData.verdict}</td>
                  </tr>
                  ` : ''}
                </table>
              </div>
              
              ${updateData.remarks ? `
              <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                <h4 style="color: #1e40af; margin-top: 0; font-size: 16px;">Session Remarks:</h4>
                <p style="color: #1e293b; margin: 0; line-height: 1.6; white-space: pre-wrap;">${updateData.remarks}</p>
              </div>
              ` : ''}
              
              <p style="color: #475569; font-size: 14px; line-height: 1.6;">
                Please log into the CaseFlow portal to view complete case timeline and all updates.
              </p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #e2e8f0;">
                <p style="color: #64748b; font-size: 12px; margin: 0; line-height: 1.5;">
                  This is an automated message from CaseFlow Case Management System.<br>
                  Please do not reply to this email. For inquiries, please contact your local police station.
                </p>
              </div>
            </div>
          </div>
        `;
        break;

      default:
        throw new Error(`Unknown update type: ${updateType}`);
    }

    // Send the email
    console.log(`Attempting to send ${updateType} email to: ${userEmail}`);
    const emailResult = await sendEmailNotification(userEmail, subject, htmlContent);

    if (!emailResult.success) {
      console.error("Failed to send email:", emailResult.error);
      // Don't fail the request if email fails, but log it
    } else {
      console.log("Email sent successfully to:", userEmail);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Email notification ${emailResult.success ? 'sent' : 'attempted'} to ${userEmail}`,
        caseNumber: caseData.case_number,
        caseId: caseData.id,
        updateType,
        emailSent: emailResult.success,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );

  } catch (error: any) {
    console.error("Email notification error:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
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