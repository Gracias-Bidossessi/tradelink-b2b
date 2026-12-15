
-- Fix security: deny anonymous (unauthenticated) access to profiles table
-- This prevents scraping of sensitive PII including email, phone, GPS coordinates

CREATE POLICY "Deny anonymous access to profiles"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Also protect supplier_offers from anonymous access
-- (supplier location and company info is also sensitive)
CREATE POLICY "Deny anonymous access to supplier_offers"
  ON public.supplier_offers
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Protect user_roles from anonymous access
CREATE POLICY "Deny anonymous access to user_roles"
  ON public.user_roles
  FOR SELECT
  USING (auth.uid() IS NOT NULL);
