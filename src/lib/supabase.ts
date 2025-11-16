import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  role: 'admin' | 'citizen';
  created_at: string;
}

export interface Officer {
  id: string;
  name: string;
  rank: string;
  availability: boolean;
  workload: number;
  station_id: string;
  created_at: string;
}

export interface Resource {
  id: string;
  type: 'vehicle' | 'equipment';
  name: string;
  status: 'available' | 'allocated' | 'maintenance';
  assigned_to: string | null;
  created_at: string;
}

export interface Case {
  id: string;
  case_number: string;
  title: string;
  description: string;
  severity_score: number;
  aging_factor: number;
  computed_priority: number;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  assigned_officer_id: string | null;
  station_id: string;
  filed_by: string;
  created_at: string;
  updated_at: string;
  officers?: Officer;
}

export interface CaseUpdate {
  id: string;
  case_id: string;
  session_number: number;
  verdict: string | null;
  remarks: string;
  updated_by: string;
  created_at: string;
}

export interface CaseDocument {
  id: string;
  case_id: string;
  filename: string;
  file_url: string;
  file_type: string;
  uploaded_by: string;
  created_at: string;
}
