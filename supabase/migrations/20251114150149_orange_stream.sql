/*
  # Add foreign key relationship between cases and profiles

  1. Changes
    - Add foreign key constraint linking cases.filed_by to profiles.id
    - This allows Supabase PostgREST to properly join cases with profiles in queries

  2. Notes
    - The cases.filed_by column already references users.id
    - The profiles.id column also references users.id  
    - This creates a proper relationship path: cases -> profiles via the shared user ID
*/

-- Add foreign key constraint between cases.filed_by and profiles.id
ALTER TABLE public.cases 
ADD CONSTRAINT cases_filed_by_profiles_fkey 
FOREIGN KEY (filed_by) REFERENCES public.profiles(id);