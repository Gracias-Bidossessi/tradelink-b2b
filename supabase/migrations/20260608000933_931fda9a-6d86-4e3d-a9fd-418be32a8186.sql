
-- 1. supplier_offers.admin_notes: revoke from anon/authenticated
REVOKE SELECT (admin_notes) ON public.supplier_offers FROM anon, authenticated;

-- 2. Drop ineffective deny-anonymous PERMISSIVE policy on supplier_offers
DROP POLICY IF EXISTS "Deny anonymous access to supplier_offers" ON public.supplier_offers;

-- 3. Restrict storage object listing on public buckets to authenticated users.
-- Public file URLs continue to work via the CDN (RLS does not apply to public bucket file fetches).
DROP POLICY IF EXISTS "Anyone can view shop assets" ON storage.objects;
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Product images are publicly accessible" ON storage.objects;

CREATE POLICY "Authenticated users can list shop assets"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'shops');

CREATE POLICY "Authenticated users can list avatars"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users can list product images"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'products');

-- 4. SECURITY DEFINER functions: restrict EXECUTE on trigger-only helpers.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.generate_invoice_number() FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated, PUBLIC;

-- Restrict role/status helpers from anon when not needed in anon-facing RLS.
-- has_role and get_user_status are only referenced in policies hit by authenticated users.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_user_status(uuid) FROM anon, PUBLIC;
-- is_verified_supplier is used in the public-facing supplier_offers/shops policies, so anon must keep EXECUTE.
