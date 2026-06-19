-- Add bio and location columns to profiles table
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS bio TEXT,
  ADD COLUMN IF NOT EXISTS location TEXT;

-- Update profiles table schema
ALTER TABLE profiles
  ALTER COLUMN updated_at SET DEFAULT NOW();

-- Ensure RLS policy allows profile updates
-- Policy should already exist, but confirming here
