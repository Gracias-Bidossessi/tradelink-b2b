
-- 1. Fix user_roles SELECT: drop overly permissive "Deny anonymous" policy that actually allowed all authenticated users to read everything
DROP POLICY IF EXISTS "Deny anonymous access to user_roles" ON public.user_roles;

-- 2. Remove client-side INSERT privilege escalation vector
DROP POLICY IF EXISTS "Users can insert their own role as buyer on signup" ON public.user_roles;

-- 3. Update handle_new_user trigger to also assign default buyer role server-side
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    NEW.email
  );

  -- Assign default buyer role server-side (cannot be tampered with by client)
  INSERT INTO public.user_roles (user_id, role, verified)
  VALUES (NEW.id, 'buyer', false)
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$function$;

-- Ensure trigger exists on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Hide admin_notes on shops from public/non-admin viewers via column-level revocation.
-- Admins keep access via the "Admins can manage all shops" policy + table-level grants.
REVOKE SELECT (admin_notes) ON public.shops FROM anon, authenticated;
