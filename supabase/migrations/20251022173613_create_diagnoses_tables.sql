/*
  # Skin Disease Diagnosis App Schema

  1. New Tables
    - `diagnoses`
      - `id` (uuid, primary key) - Unique identifier for each diagnosis
      - `user_id` (uuid) - User who performed the diagnosis (for future auth)
      - `image_url` (text) - URL or data URI of the uploaded image
      - `disease_name` (text) - Detected skin condition name
      - `confidence` (numeric) - Confidence score (0-100)
      - `severity` (text) - Severity level (mild, moderate, severe)
      - `description` (text) - Description of the condition
      - `recommendations` (jsonb) - Treatment recommendations and care instructions
      - `created_at` (timestamptz) - Timestamp of diagnosis
      
    - `hospitals`
      - `id` (uuid, primary key) - Unique identifier for each hospital
      - `name` (text) - Hospital name
      - `address` (text) - Full address
      - `phone` (text) - Contact phone number
      - `latitude` (numeric) - Latitude coordinate
      - `longitude` (numeric) - Longitude coordinate
      - `specialties` (text[]) - Array of medical specialties
      - `rating` (numeric) - Hospital rating (0-5)
      - `created_at` (timestamptz) - Record creation timestamp
      
  2. Security
    - Enable RLS on `diagnoses` table
    - Enable RLS on `hospitals` table
    - Add policies for public access (no auth required for MVP)
    
  3. Indexes
    - Index on diagnoses.created_at for faster history queries
    - Index on hospitals location for geospatial queries
*/

-- Create diagnoses table
CREATE TABLE IF NOT EXISTS diagnoses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  image_url text NOT NULL,
  disease_name text NOT NULL,
  confidence numeric NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  severity text NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe')),
  description text NOT NULL,
  recommendations jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create hospitals table
CREATE TABLE IF NOT EXISTS hospitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  phone text,
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  specialties text[] DEFAULT '{}',
  rating numeric DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE diagnoses ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;

-- Policies for diagnoses (public access for MVP)
CREATE POLICY "Anyone can view diagnoses"
  ON diagnoses FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can create diagnoses"
  ON diagnoses FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Policies for hospitals (public read access)
CREATE POLICY "Anyone can view hospitals"
  ON hospitals FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert hospitals"
  ON hospitals FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_diagnoses_created_at ON diagnoses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hospitals_location ON hospitals(latitude, longitude);

-- Insert sample hospitals data
INSERT INTO hospitals (name, address, phone, latitude, longitude, specialties, rating) VALUES
  ('City General Hospital', '123 Main St, Downtown', '555-0101', 40.7128, -74.0060, ARRAY['Dermatology', 'Emergency'], 4.5),
  ('Skin Care Medical Center', '456 Park Ave, Midtown', '555-0102', 40.7580, -73.9855, ARRAY['Dermatology', 'Cosmetic Surgery'], 4.8),
  ('Community Health Clinic', '789 Elm St, Uptown', '555-0103', 40.7829, -73.9654, ARRAY['General Medicine', 'Dermatology'], 4.2),
  ('Advanced Dermatology Institute', '321 Oak Rd, West Side', '555-0104', 40.7489, -73.9680, ARRAY['Dermatology', 'Allergology'], 4.9),
  ('Metro Medical Plaza', '654 Broadway, East Side', '555-0105', 40.7614, -73.9776, ARRAY['Emergency', 'Dermatology', 'Surgery'], 4.6)
ON CONFLICT DO NOTHING;