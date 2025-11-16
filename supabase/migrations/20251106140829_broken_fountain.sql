/*
  # Update profiles table for enhanced citizen information

  1. Schema Changes
    - Add email and phone columns to profiles table
    - These will store additional contact information for citizens

  2. Security
    - Maintain existing RLS policies
    - No changes to security model
*/

-- Add email and phone columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email'
  ) THEN
    ALTER TABLE profiles ADD COLUMN email text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'phone'
  ) THEN
    ALTER TABLE profiles ADD COLUMN phone text;
  END IF;
END $$;