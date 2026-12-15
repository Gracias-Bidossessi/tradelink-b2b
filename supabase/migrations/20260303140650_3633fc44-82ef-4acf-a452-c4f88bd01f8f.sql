
-- ============================================
-- SHOPS (BOUTIQUES) TABLE
-- ============================================

CREATE TYPE public.shop_status AS ENUM ('pending', 'approved', 'suspended', 'rejected');

CREATE TABLE public.shops (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  banner_url TEXT,
  description TEXT,
  categories TEXT[] DEFAULT '{}',
  country TEXT DEFAULT 'Benin',
  city TEXT,
  currency TEXT DEFAULT 'XOF',
  whatsapp_contact TEXT,
  availability TEXT,
  status shop_status NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT one_shop_per_supplier UNIQUE (owner_id)
);

-- Add shop_id to supplier_offers
ALTER TABLE public.supplier_offers ADD COLUMN shop_id UUID REFERENCES public.shops(id) ON DELETE SET NULL;

-- Enable RLS
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public can view approved shops"
  ON public.shops FOR SELECT
  USING (status = 'approved');

CREATE POLICY "Owners can view own shop"
  ON public.shops FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Verified suppliers can create shop"
  ON public.shops FOR INSERT
  WITH CHECK (
    auth.uid() = owner_id
    AND is_verified_supplier(auth.uid())
  );

CREATE POLICY "Owners can update own shop"
  ON public.shops FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Admins can manage all shops"
  ON public.shops FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- Trigger for updated_at
CREATE TRIGGER update_shops_updated_at
  BEFORE UPDATE ON public.shops
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Index for slug lookups
CREATE INDEX idx_shops_slug ON public.shops (slug);
CREATE INDEX idx_shops_owner ON public.shops (owner_id);
CREATE INDEX idx_shops_status ON public.shops (status);
CREATE INDEX idx_supplier_offers_shop ON public.supplier_offers (shop_id);

-- Storage bucket for shop assets
INSERT INTO storage.buckets (id, name, public) VALUES ('shops', 'shops', true);

CREATE POLICY "Anyone can view shop assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'shops');

CREATE POLICY "Shop owners can upload assets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'shops'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Shop owners can update assets"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'shops'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Shop owners can delete assets"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'shops'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
