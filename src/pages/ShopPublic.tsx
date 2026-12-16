import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { SocialShareButtons } from '@/components/common/SocialShareButtons';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Store, MapPin, Share2, Package, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { ProtectedActionButton } from '@/components/common/ProtectedActionButton';
import { PublicProductCard } from '@/components/product/PublicProductCard';

export default function ShopPublic() {
  const { slug } = useParams<{ slug: string }>();
  const { user, isApproved } = useAuth();
  const navigate = useNavigate();
  const [showShare, setShowShare] = useState(false);
  const viewCounted = useRef(false);

  const { data: shop, isLoading, isError, refetch } = useQuery({
    queryKey: ['shop', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('shops')
        .select('*')
        .eq('slug', slug!)
        .eq('status', 'approved' as any)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const { data: products } = useQuery({
    queryKey: ['shop-products', shop?.owner_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('supplier_offers')
        .select('id, product_type, description, price_min, price_max, currency, product_image, product_images, capacity, country')
        .eq('user_id', shop!.owner_id)
        .eq('status', 'active')
        .eq('approved', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!shop?.owner_id,
  });

  const { data: ownerVerified = false } = useQuery({
    queryKey: ['shop-owner-verified', shop?.owner_id],
    enabled: !!shop?.owner_id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_roles')
        .select('verified')
        .eq('user_id', shop!.owner_id)
        .eq('role', 'supplier')
        .maybeSingle();
      if (error) throw error;
      return !!data?.verified;
    },
  });

  // Compteur de vues de la boutique (fonction SQL SECURITY DEFINER).
  useEffect(() => {
    if (!shop?.slug || viewCounted.current) return;
    viewCounted.current = true;
    void supabase.rpc('increment_shop_view', { p_slug: shop.slug });
  }, [shop?.slug]);

  const handleContact = async () => {
    if (!user) {
      toast.info('Connectez-vous pour contacter cette boutique');
      return;
    }
    if (!isApproved) {
      toast.info('Confirmez votre compte pour contacter cette boutique.');
      return;
    }
    if (!shop) return;
    try {
      const { error } = await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: shop.owner_id,
        message_text: `Bonjour, je suis intéressé par votre boutique "${shop.name}".`,
      });
      if (error) throw error;
      navigate('/messages');
    } catch {
      toast.error('Erreur lors de l\'envoi');
    }
  };

  if (isLoading) {
    return <AppLayout><LoadingSpinner size="lg" text="Chargement..." className="py-20" /></AppLayout>;
  }

  if (isError) {
    return (
      <AppLayout>
        <div className="container max-w-2xl space-y-4 py-20 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
            <Store className="h-6 w-6 text-muted-foreground" />
          </span>
          <h1 className="font-heading text-3xl text-primary">Impossible de charger cette boutique</h1>
          <p className="text-sm text-muted-foreground">Une erreur est survenue. Vérifiez votre connexion puis réessayez.</p>
          <Button onClick={() => void refetch()}>Réessayer</Button>
        </div>
      </AppLayout>
    );
  }

  if (!shop) {
    return (
      <AppLayout>
        <div className="container max-w-2xl py-20 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
            <Store className="h-6 w-6 text-muted-foreground" />
          </span>
          <h1 className="mt-4 font-heading text-3xl text-primary">Boutique introuvable</h1>
          <p className="mt-3 text-sm text-muted-foreground">Cette boutique n'existe pas ou n'est pas encore publiée.</p>
          <Button asChild className="mt-5"><Link to="/">Retour à l'accueil</Link></Button>
        </div>
      </AppLayout>
    );
  }

  const pageUrl = `${window.location.origin}${import.meta.env.BASE_URL}shops/${shop.slug}`;
  const shopImage = shop.banner_url || shop.logo_url;
  const categories = (shop.categories as string[] | null) || [];
  const location = [shop.city, shop.country].filter(Boolean).join(', ');

  return (
    <AppLayout>
      <Helmet>
        <title>{`${shop.name} - Boutique TRADELINK`}</title>
        <meta name="description" content={shop.description || `Boutique ${shop.name} sur TRADELINK`} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={`${shop.name} - Boutique TRADELINK`} />
        <meta property="og:description" content={shop.description || `Boutique ${shop.name} sur TRADELINK`} />
        <meta property="og:type" content="business.business" />
        <meta property="og:url" content={pageUrl} />
        {shopImage && <meta property="og:image" content={shopImage} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${shop.name} - Boutique TRADELINK`} />
        <meta name="twitter:description" content={shop.description || `Boutique ${shop.name} sur TRADELINK`} />
        {shopImage && <meta name="twitter:image" content={shopImage} />}
      </Helmet>

      {/* Bannière */}
      <div className="relative h-56 overflow-hidden bg-primary md:h-80">
        {shop.banner_url ? (
          <img src={shop.banner_url} alt={`Bannière de ${shop.name}`} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full hero-gradient" aria-hidden="true" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" aria-hidden="true" />
      </div>

      <div className="container relative z-10 pb-14">
        {/* En-tête boutique */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
            <div className="-mt-14 h-28 w-28 shrink-0 overflow-hidden rounded-[1.75rem] border-4 border-background bg-card shadow-lg md:-mt-16">
              {shop.logo_url ? (
                <img src={shop.logo_url} alt={shop.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-secondary">
                  <Store className="h-10 w-10 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2">
                {ownerVerified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-success">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Boutique vérifiée
                  </span>
                ) : (
                  <span className="eyebrow text-accent">Boutique</span>
                )}
              </div>
              <h1 className="mt-2 font-heading text-4xl leading-[1.05] text-primary md:text-5xl">
                {shop.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                {location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {location}
                  </span>
                )}
                {categories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((c) => (
                      <Badge key={c} variant="outline" className="rounded-full border-border/80 text-[10px] font-medium">
                        {c}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <ProtectedActionButton
              label="Contacter la boutique"
              size="lg"
              onAuthorizedClick={handleContact}
              onVisitorClick={() => toast.info('Connectez-vous pour contacter cette boutique.')}
              visitorMessage="Connectez-vous pour contacter cette boutique."
              pendingMessage="Confirmez votre compte pour contacter cette boutique."
            />
            <Button variant="outline" size="icon" onClick={() => setShowShare(true)} aria-label="Partager cette boutique">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {shop.description && (
          <div className="mt-8 max-w-3xl rounded-[1.4rem] border border-border/70 bg-card p-6">
            <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground md:text-[15px]">
              {shop.description}
            </p>
          </div>
        )}

        {/* Produits */}
        <div className="mt-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-accent">La sélection</p>
              <h2 className="mt-2 font-heading text-3xl text-primary md:text-4xl">
                Produits
                <span className="ml-2 align-middle font-sans text-sm font-medium text-muted-foreground">
                  {products?.length || 0}
                </span>
              </h2>
            </div>
          </div>

          {!products || products.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-border bg-card/60 px-6 py-16 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                <Package className="h-5 w-5 text-muted-foreground" />
              </span>
              <p className="mt-4 font-heading text-2xl text-primary">Aucun produit publié pour le moment.</p>
              <p className="mt-2 text-sm text-muted-foreground">Cette boutique prépare sa sélection.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <PublicProductCard
                  key={p.id}
                  offer={{ ...p, user_id: shop.owner_id }}
                  supplier={{
                    company_name: shop.name,
                    city: shop.city,
                    country: shop.country,
                    profile_image: shop.logo_url,
                  }}
                  verified={!!ownerVerified}
                  onAuthorizedContact={() => handleContact()}
                  onVisitorContact={() => toast.info('Connectez-vous pour contacter cette boutique.')}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={showShare} onOpenChange={setShowShare}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Partager cette boutique</DialogTitle>
          </DialogHeader>
          <SocialShareButtons url={pageUrl} title={`${shop.name} - TRADELINK`} description={shop.description || undefined} />
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
