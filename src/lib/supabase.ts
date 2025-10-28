import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Diagnosis {
  id: string;
  user_id?: string;
  image_url: string;
  disease_name: string;
  confidence: number;
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  recommendations: string[];
  created_at: string;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  phone?: string;
  latitude: number;
  longitude: number;
  specialties: string[];
  rating: number;
  created_at: string;
}
