-- Fix the SECURITY DEFINER view issue by recreating with SECURITY INVOKER
DROP VIEW IF EXISTS public.public_profiles;

CREATE VIEW public.public_profiles
WITH (security_invoker = true) AS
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

GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Add a policy that allows anon/public to read limited profile data for approved users only
-- This is needed so the SECURITY INVOKER view can actually read profiles
CREATE POLICY "Public can view approved profiles limited"
ON public.profiles
FOR SELECT
USING (status = 'approved');
