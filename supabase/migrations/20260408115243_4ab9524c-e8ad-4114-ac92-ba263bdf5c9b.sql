-- Performance indexes for supplier_offers
CREATE INDEX IF NOT EXISTS idx_supplier_offers_status_created ON public.supplier_offers (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_supplier_offers_user_id ON public.supplier_offers (user_id);

-- Performance indexes for buyer_requests
CREATE INDEX IF NOT EXISTS idx_buyer_requests_status_created ON public.buyer_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_buyer_requests_user_id ON public.buyer_requests (user_id);

-- Performance indexes for messages
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages (sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON public.messages (receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages (created_at DESC);

-- Performance indexes for profiles
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles (status);

-- Performance indexes for transactions
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions (user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions (status);

-- Performance indexes for shops
CREATE INDEX IF NOT EXISTS idx_shops_owner_id ON public.shops (owner_id);
CREATE INDEX IF NOT EXISTS idx_shops_status ON public.shops (status);
CREATE INDEX IF NOT EXISTS idx_shops_slug ON public.shops (slug);