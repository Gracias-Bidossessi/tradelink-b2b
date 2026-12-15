-- Fix 1: Replace overly permissive "Public can view basic profiles" policy
-- Drop the dangerous USING (true) policy
DROP POLICY IF EXISTS "Public can view basic profiles" ON public.profiles;

-- Create a restricted public view that only shows non-sensitive fields for approved users
-- We use a VIEW to restrict which columns are publicly accessible
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  id,
  full_name,
  company_name,
  company_description,
  country,
  city,
  profile_image,
  years_experience,
  created_at
FROM public.profiles
WHERE status = 'approved';

-- Grant SELECT on the view to anon and authenticated roles
GRANT SELECT ON public.public_profiles TO anon, authenticated;
