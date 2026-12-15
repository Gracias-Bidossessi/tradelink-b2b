import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { SocialShareButtons } from '@/components/common/SocialShareButtons';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Store, MapPin, Share2, Package, ImageIcon } from 'lucide-react';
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
        <div className="container py-20 text-center space-y-4">
          <Store className="h-16 w-16 text-muted-foreground mx-auto" />
          <h1 className="text-2xl font-bold">Impossible de charger cette boutique</h1>
          <p className="text-muted-foreground">Une erreur est survenue. Vérifiez votre connexion puis réessayez.</p>
          <Button onClick={() => void refetch()}>Réessayer</Button>
        </div>
      </AppLayout>
    );
  }

  if (!shop) {
    return (
      <AppLayout>
        <div className="container py-20 text-center">
          <Store className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Boutique introuvable</h1>
          <p className="text-muted-foreground mb-4">Cette boutique n'existe pas ou n'est pas encore publiée.</p>
          <Button asChild><Link to="/">Retour à l'accueil</Link></Button>
        </div>
      </AppLayout>
    );
  }

  const pageUrl = `${window.location.origin}${import.meta.env.BASE_URL}shops/${shop.slug}`;
  const shopImage = shop.banner_url || shop.logo_url;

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
      {/* Banner */}
      <div className="relative h-48 md:h-64 bg-muted">
        {shop.banner_url ? (
          <img src={shop.banner_url} alt="Bannière" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full hero-gradient opacity-30" />
        )}
      </div>

      <div className="container -mt-12 relative z-10 pb-8">
        {/* Shop Header */}
        <div className="flex flex-col sm:flex-row gap-4 items-start mb-8">
          <div className="w-24 h-24 rounded-xl border-4 border-card bg-card overflow-hidden shadow-lg flex-shrink-0">
            {shop.logo_url ? (
              <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted"><Store className="h-10 w-10 text-muted-foreground" /></div>
            )}
          </div>
          <div className="flex-1 pt-2">
            <h1 className="text-2xl md:text-3xl font-bold">{shop.name}</h1>
            {(shop.city || shop.country) && (
              <p className="text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4" />
                {[shop.city, shop.country].filter(Boolean).join(', ')}
              </p>
            )}
            {shop.categories && (shop.categories as string[]).length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {(shop.categories as string[]).map(c => <Badge key={c} variant="outline" className="text-xs">{c}</Badge>)}
              </div>
            )}
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <ProtectedActionButton
              label="Contacter"
              className="flex-1 sm:flex-none"
              onAuthorizedClick={handleContact}
              onVisitorClick={() => toast.info('Connectez-vous pour contacter cette boutique.')}
              visitorMessage="Connectez-vous pour contacter cette boutique."
              pendingMessage="Confirmez votre compte pour contacter cette boutique."
            />
            <Button variant="outline" onClick={() => setShowShare(true)}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Description */}
        {shop.description && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <p className="text-muted-foreground whitespace-pre-line">{shop.description}</p>
            </CardContent>
          </Card>
        )}

        {/* Products Grid */}
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Package className="h-5 w-5" /> Produits ({products?.length || 0})
        </h2>

        {!products || products.length === 0 ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">Aucun produit publié pour le moment.</CardContent></Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
