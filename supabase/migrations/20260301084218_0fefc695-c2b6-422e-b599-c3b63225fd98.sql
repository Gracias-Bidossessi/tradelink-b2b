
-- Add currency column to supplier_offers (ISO 4217, default USD)
ALTER TABLE public.supplier_offers
ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'USD';
