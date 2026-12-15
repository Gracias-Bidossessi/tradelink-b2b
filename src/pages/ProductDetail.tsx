import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { ImageCarousel } from '@/components/common/ImageCarousel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { formatPriceRange } from '@/lib/currencies';
import { SocialShareButtons } from '@/components/common/SocialShareButtons';
import {
  MapPin, Package, Calendar, Building2, ArrowLeft, User, Share2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { PendingBanner } from '@/components/common/PendingBanner';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ProtectedActionButton } from '@/components/common/ProtectedActionButton';
import { toast } from 'sonner';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isPending, user, isApproved } = useAuth();
  const [authDialog, setAuthDialog] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [isContacting, setIsContacting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['product-detail', id],
    queryFn: async () => {
      const { data: offer, error } = await supabase
        .from('supplier_offers')
        .select('*')
        .eq('id', id!)
        .eq('status', 'active')
        .eq('approved', true)
        .single();
      if (error || !offer) throw new Error('Produit introuvable');

      const { data: profile } = await supabase
          .from('public_profiles')
        .select('id, full_name, company_name, company_description, city, country, profile_image, years_experience, created_at')
        .eq('id', offer.user_id)
        .single();

      return { offer, profile };
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <AppLayout hideNav>
        <div className="container py-8 max-w-4xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-80 w-full rounded-xl mb-6" />
          <Skeleton className="h-6 w-64 mb-3" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </AppLayout>
    );
  }

  if (!data) {
    return (
      <AppLayout hideNav>
        <div className="container py-16 text-center">
          <Package className="h-16 w-16 text-muted-foreground/40 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Produit introuvable</h2>
          <p className="text-muted-foreground mb-6">Ce produit n'existe pas ou n'est plus disponible.</p>
          <Button asChild variant="outline"><Link to="/">Retour à l'accueil</Link></Button>
        </div>
      </AppLayout>
    );
  }

  const { offer, profile } = data;

  const handleContact = async () => {
    if (!user) {
      setAuthDialog(true);
      return;
    }
    if (!isApproved) {
      toast.info('Confirmez votre compte pour contacter ce fournisseur.');
      return;
    }
    if (isContacting) return;

    setIsContacting(true);
    try {
      const { error } = await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: offer.user_id,
        message_text: `Bonjour, je suis intéressé par votre offre « ${offer.product_type} ». Pouvons-nous en discuter ?`,
      });
      if (error) throw error;
      navigate('/messages');
    } catch (error: any) {
      toast.error(error?.message || 'Impossible de contacter ce fournisseur pour le moment.');
    } finally {
      setIsContacting(false);
    }
  };
  const allImages = [
    ...(offer.product_image ? [offer.product_image] : []),
    ...(offer.product_images || []),
  ].filter((img, i, arr) => arr.indexOf(img) === i);

  const currency = (offer as any).currency || 'USD';
  const priceText = formatPriceRange(offer.price_min, offer.price_max, currency);

  const productUrl = `${window.location.origin}${import.meta.env.BASE_URL}products/${offer.id}`;
  const shareTitle = `${offer.product_type} – ${profile?.company_name || profile?.full_name || 'TRADELINK'}`;
  const shareDescription = `${priceText ? priceText + ' • ' : ''}${offer.description?.slice(0, 100) || ''}`;

  const embedVideoUrl = getEmbedUrl(offer.video_url);

  return (
    <AppLayout hideNav>
      <Helmet>
        <title>{shareTitle}</title>
        <meta name="description" content={shareDescription} />
        <link rel="canonical" href={productUrl} />
        <meta property="og:title" content={shareTitle} />
        <meta property="og:description" content={shareDescription} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={productUrl} />
        {allImages[0] && <meta property="og:image" content={allImages[0]} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={shareTitle} />
        <meta name="twitter:description" content={shareDescription} />
        {allImages[0] && <meta name="twitter:image" content={allImages[0]} />}
      </Helmet>
      <div className="container py-6 max-w-4xl">
        {isPending && <div className="mb-4"><PendingBanner /></div>}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/"><ArrowLeft className="h-4 w-4 mr-2" />Accueil</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowShare(true)}>
            <Share2 className="h-4 w-4 mr-2" />Partager
          </Button>
        </div>

        {/* Images */}
        {allImages.length > 0 ? (
          <ImageCarousel images={allImages} className="h-72 md:h-96 rounded-xl mb-6" showThumbnails />
        ) : (
          <div className="h-72 md:h-96 rounded-xl bg-muted flex items-center justify-center mb-6">
            <Package className="h-16 w-16 text-muted-foreground/30" />
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main info */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant="secondary">{offer.product_type}</Badge>
                {priceText && (
                  <span className="text-lg font-bold text-accent">{priceText}</span>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold mb-1">{offer.product_type}</h1>
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />{offer.country || 'International'}
                </span>
                <span className="flex items-center gap-1">
                  <Package className="h-3.5 w-3.5" />Capacité : {offer.capacity?.toLocaleString()} unités
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDistanceToNow(new Date(offer.created_at), { addSuffix: true, locale: fr })}
                </span>
              </div>
            </div>

            {/* Description */}
            {offer.description && (
              <div>
                <h2 className="font-semibold mb-2">Description</h2>
                <p className="text-muted-foreground whitespace-pre-line">{offer.description}</p>
              </div>
            )}

            {/* Video */}
            {embedVideoUrl && (
              <div>
                <h2 className="font-semibold mb-2">Vidéo</h2>
                <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                  <iframe
                    src={embedVideoUrl}
                    title="Vidéo produit"
                    className="w-full h-full"
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Supplier sidebar */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-12 w-12">
                    {profile?.profile_image ? (
                      <AvatarImage src={profile.profile_image} alt={profile.full_name} />
                    ) : null}
                    <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                      {(profile?.full_name || 'F')[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{profile?.company_name || profile?.full_name}</h3>
                    {profile?.city && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />{profile.city}, {profile.country}
                      </p>
                    )}
                  </div>
                </div>

                {profile?.company_description && (
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-3">{profile.company_description}</p>
                )}

                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-4">
                  {profile?.years_experience && profile.years_experience > 0 && (
                    <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{profile.years_experience} ans d'exp.</span>
                  )}
                  {profile?.created_at && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Membre depuis {formatDistanceToNow(new Date(profile.created_at), { locale: fr })}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <ProtectedActionButton
                    label={isContacting ? 'Envoi…' : 'Contacter le fournisseur'}
                    className="w-full"
                    onAuthorizedClick={() => handleContact()}
                    onVisitorClick={() => setAuthDialog(true)}
                    visitorMessage="Connectez-vous pour contacter ce fournisseur."
                    pendingMessage="Confirmez votre compte pour contacter ce fournisseur."
                  />
                  <Button variant="outline" className="w-full" asChild>
                    <Link to={`/browse`}>
                      <User className="h-4 w-4 mr-2" />Voir le profil
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Auth dialog */}
        <Dialog open={authDialog} onOpenChange={setAuthDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Connexion requise</DialogTitle>
              <DialogDescription>Créez un compte ou connectez-vous pour interagir avec ce fournisseur.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 pt-2">
              <Button variant="gold" asChild><Link to="/register">Créer un compte</Link></Button>
              <Button variant="outline" asChild><Link to="/login">Se connecter</Link></Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Share dialog */}
        <Dialog open={showShare} onOpenChange={setShowShare}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Partager ce produit</DialogTitle>
            </DialogHeader>
            <SocialShareButtons url={productUrl} title={shareTitle} description={shareDescription} image={allImages[0]} />
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}

function getEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com') || u.hostname.includes('youtu.be')) {
      const id = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('vimeo.com')) {
      const id = u.pathname.split('/').pop();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {}
  return null;
}
