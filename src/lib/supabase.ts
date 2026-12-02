import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface InquiryPayload {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

export interface InquiryRecord extends InquiryPayload {
  id: string | number;
  created_at?: string;
}

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseClientConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseClientConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
