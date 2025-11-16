/*
  # Fix infinite recursion in profiles RLS policies

  1. Problem
    - The "Admins can read all profiles" policy creates infinite recursion
    - It queries the profiles table to check if user is admin, causing a loop

  2. Solution
    - Drop the problematic recursive policy
    - Keep the simple policies that don't cause recursion
    - Admins can still manage profiles through direct database access or service role

  3. Security
    - Users can still read and update their own profiles
    - Users can still insert their own profile during signup
    - Removes the recursive admin policy that was causing the error
*/

-- Drop the problematic recursive policy
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;

-- The remaining policies are safe and don't cause recursion:
-- - "Users can view own profile" (uid() = id)
-- - "Users can update own profile" (uid() = id) 
-- - "Users can insert own profile" (uid() = id)

-- These policies work correctly without recursion