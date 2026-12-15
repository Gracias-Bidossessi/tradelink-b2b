-- Remove public anonymous access to buyer requests
DROP POLICY IF EXISTS "Public can view open requests" ON public.buyer_requests;

-- Allow any authenticated user to view open requests (for marketplace browsing)
CREATE POLICY "Authenticated users can view open requests"
ON public.buyer_requests
FOR SELECT
USING (auth.uid() IS NOT NULL AND status = 'open'::request_status);