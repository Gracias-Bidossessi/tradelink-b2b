-- Fix 1: Remove the policy that exposes all profile columns to anonymous users
DROP POLICY IF EXISTS "Public can view approved profiles limited" ON public.profiles;

-- Also remove the ineffective deny policy (OR logic makes it useless)
DROP POLICY IF EXISTS "Deny anonymous access to profiles" ON public.profiles;

-- Fix 2: Restrict role self-assignment to 'buyer' only
DROP POLICY IF EXISTS "Users can insert their own role on signup" ON public.user_roles;

CREATE POLICY "Users can insert their own role as buyer on signup"
ON public.user_roles
FOR INSERT
WITH CHECK (auth.uid() = user_id AND role = 'buyer');