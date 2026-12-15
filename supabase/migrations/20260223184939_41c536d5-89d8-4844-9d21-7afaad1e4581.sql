
-- 1. Add video_url to supplier_offers
ALTER TABLE public.supplier_offers ADD COLUMN IF NOT EXISTS video_url text;

-- 2. Add 'pending_review' to offer_status enum for admin validation
-- We can't easily add to enum, so we add an approval column instead
ALTER TABLE public.supplier_offers ADD COLUMN IF NOT EXISTS approved boolean DEFAULT false;
ALTER TABLE public.supplier_offers ADD COLUMN IF NOT EXISTS admin_notes text;

-- 3. Update default status to 'inactive' for new offers (pending admin approval)
ALTER TABLE public.supplier_offers ALTER COLUMN status SET DEFAULT 'inactive';

-- 4. Add attachment support to messages
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS attachment_type text; -- 'image', 'video', 'audio'

-- 5. Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- 6. Create updated_at trigger for messages
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Add updated_at triggers to tables that need them
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_profiles_updated_at') THEN
    CREATE TRIGGER update_profiles_updated_at
      BEFORE UPDATE ON public.profiles
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_supplier_offers_updated_at') THEN
    CREATE TRIGGER update_supplier_offers_updated_at
      BEFORE UPDATE ON public.supplier_offers
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_buyer_requests_updated_at') THEN
    CREATE TRIGGER update_buyer_requests_updated_at
      BEFORE UPDATE ON public.buyer_requests
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;
