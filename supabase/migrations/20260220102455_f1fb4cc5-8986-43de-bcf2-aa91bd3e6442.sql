
-- Allow anonymous users to view active supplier offers from verified suppliers
CREATE POLICY "Public can view active verified offers"
ON public.supplier_offers
FOR SELECT
USING (status = 'active'::offer_status AND is_verified_supplier(user_id));

-- Allow anonymous users to view open buyer requests
CREATE POLICY "Public can view open requests"
ON public.buyer_requests
FOR SELECT
USING (status = 'open'::request_status);

-- Allow anonymous users to view basic profile info for listing display
CREATE POLICY "Public can view basic profiles"
ON public.profiles
FOR SELECT
USING (true);
