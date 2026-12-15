
-- Transaction status enum
CREATE TYPE public.transaction_status AS ENUM ('pending', 'success', 'failed');

-- Escrow status enum
CREATE TYPE public.escrow_status AS ENUM ('on_hold', 'released', 'disputed');

-- Transactions table
CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  deal_id UUID REFERENCES public.deals(id),
  supplier_offer_id UUID REFERENCES public.supplier_offers(id),
  reference_fedapay TEXT,
  amount_service NUMERIC NOT NULL,
  commission_tradelink NUMERIC NOT NULL,
  amount_total NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'XOF',
  payment_method TEXT,
  status public.transaction_status NOT NULL DEFAULT 'pending',
  escrow_status public.escrow_status NOT NULL DEFAULT 'on_hold',
  escrow_released_at TIMESTAMP WITH TIME ZONE,
  escrow_released_by UUID,
  invoice_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Generate invoice numbers
CREATE SEQUENCE public.invoice_seq START 1001;

CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.invoice_number := 'TL-' || TO_CHAR(NOW(), 'YYYYMM') || '-' || LPAD(nextval('public.invoice_seq')::TEXT, 5, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER set_invoice_number
  BEFORE INSERT ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_invoice_number();

-- Updated_at trigger
CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Users can view their own transactions
CREATE POLICY "Users can view own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can manage all transactions
CREATE POLICY "Admins can manage all transactions"
  ON public.transactions FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- System can insert transactions (via service role from edge functions)
CREATE POLICY "Service can insert transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Index for faster lookups
CREATE INDEX idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX idx_transactions_status ON public.transactions(status);
CREATE INDEX idx_transactions_reference ON public.transactions(reference_fedapay);
CREATE INDEX idx_transactions_created_at ON public.transactions(created_at);
