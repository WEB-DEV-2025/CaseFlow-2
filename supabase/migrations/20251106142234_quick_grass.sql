/*
  # Fix RLS policies for cases table

  1. Security Updates
    - Add policy for citizens to insert their own cases
    - Add policy for admins to read profiles by email
    - Ensure proper case insertion permissions

  2. Changes
    - Allow citizens to insert cases where filed_by = auth.uid()
    - Allow admins to read all profiles for case assignment
*/

-- Allow citizens to insert their own cases
CREATE POLICY "Citizens can insert own cases"
  ON cases
  FOR INSERT
  TO authenticated
  WITH CHECK (filed_by = auth.uid());

-- Allow admins to read all profiles for case assignment
CREATE POLICY "Admins can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );