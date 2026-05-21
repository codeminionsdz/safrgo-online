-- Add traveler profile fields used by the profile editor
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS favorite_destinations TEXT[] DEFAULT '{}';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS travel_history TEXT[] DEFAULT '{}';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS student_status TEXT NOT NULL DEFAULT 'none';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS student_document_url TEXT;

DO $do$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    WHERE t.relname = 'profiles'
      AND c.conname = 'profiles_student_status_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_student_status_check CHECK (student_status IN ('none', 'pending', 'verified', 'rejected'));
  END IF;
END
$do$;
