import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { ImageCarousel } from '@/components/common/ImageCarousel';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { formatPriceRange } from '@/lib/currencies';
import { SocialShareButtons } from '@/components/common/SocialShareButtons';
import {
  MapPin, Package, Calendar, Building2, ArrowLeft, Share2, ShieldCheck, ArrowUpRight,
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

      const { data: role } = await supabase
        .from('user_roles')
        .select('verified')
        .eq('user_id', offer.user_id)
        .eq('role', 'supplier')
        .maybeSingle();

      return { offer, profile, verified: !!role?.verified };
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <AppLayout hideNav>
        <div className="container max-w-6xl py-8">
          <Skeleton className="mb-6 h-8 w-32 rounded-full" />
          <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr]">
            <Skeleton className="h-[320px] w-full rounded-[1.8rem] md:h-[480px]" />
            <div className="space-y-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-14 w-4/5" />
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="mt-6 h-44 w-full rounded-[1.4rem]" />
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!data) {
    return (
      <AppLayout hideNav>
        <div className="container max-w-2xl py-20 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
            <Package className="h-6 w-6 text-muted-foreground" />
          </span>
          <h2 className="mt-5 font-heading text-3xl text-primary md:text-4xl">Produit introuvable</h2>
          <p className="mt-3 text-sm text-muted-foreground">Ce produit n'existe pas ou n'est plus disponible.</p>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/browse">Retour au marché</Link>
          </Button>
        </div>
      </AppLayout>
    );
  }

  const { offer, profile, verified } = data;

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
  const supplierName = profile?.company_name || profile?.full_name || 'Fournisseur TRADELINK';
  const shareTitle = `${offer.product_type} – ${supplierName}`;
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

      <div className="container max-w-6xl py-6 md:py-8">
        {isPending && <div className="mb-5"><PendingBanner /></div>}

        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            to="/browse"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au marché
          </Link>
          <Button variant="ghost" size="sm" onClick={() => setShowShare(true)}>
            <Share2 className="h-4 w-4" />
            Partager
          </Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            {allImages.length > 0 ? (
              <ImageCarousel
                images={allImages}
                className="relative overflow-hidden rounded-[1.75rem]"
                mainImageClass="h-[300px] sm:h-[400px] lg:h-[500px]"
                showThumbnails
              />
            ) : (
              <div className="flex h-[300px] items-center justify-center rounded-[1.75rem] bg-secondary sm:h-[400px] lg:h-[500px]">
                <Package className="h-14 w-14 text-muted-foreground/30" />
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {verified && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Fournisseur vérifié
                </span>
              )}
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {formatDistanceToNow(new Date(offer.created_at), { addSuffix: true, locale: fr })}
              </span>
            </div>

            <h1 className="mt-5 font-heading text-[2.5rem] leading-[1.06] text-primary md:text-[3.15rem]">
              {offer.product_type}
            </h1>

            {priceText && <p className="mt-4 font-heading text-3xl text-accent">{priceText}</p>}

            <div className="mt-6 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-secondary/50 px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {offer.country || 'International'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-secondary/50 px-3 py-1.5">
                <Package className="h-3.5 w-3.5" />
                Capacité : {offer.capacity?.toLocaleString('fr-FR')} unités
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-secondary/50 px-3 py-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(offer.created_at).toLocaleDateString('fr-FR')}
              </span>
            </div>

            {/* Bloc fournisseur / contact */}
            <div className="mt-8 rounded-[1.4rem] border border-border/70 bg-card p-5 sm:p-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14 ring-1 ring-border">
                  {profile?.profile_image ? (
                    <AvatarImage src={profile.profile_image} alt={supplierName} />
                  ) : null}
                  <AvatarFallback className="bg-primary text-base font-semibold text-primary-foreground">
                    {supplierName[0]?.toUpperCase() || 'F'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="eyebrow text-muted-foreground/70">Fournisseur</p>
                  <h2 className="mt-1 truncate font-heading text-2xl leading-tight text-primary">{supplierName}</h2>
                  {profile?.city && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {profile.city}, {profile.country}
                    </p>
                  )}
                </div>
              </div>

              {profile?.company_description && (
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {profile.company_description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                {profile?.years_experience ? (
                  <span className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />
                    {profile.years_experience} ans d'expérience
                  </span>
                ) : null}
                {profile?.created_at ? (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Membre depuis {formatDistanceToNow(new Date(profile.created_at), { locale: fr })}
                  </span>
                ) : null}
              </div>

              <div className="mt-5">
                <ProtectedActionButton
                  label={isContacting ? 'Envoi…' : 'Contacter le fournisseur'}
                  className="w-full"
                  size="lg"
                  onAuthorizedClick={() => handleContact()}
                  onVisitorClick={() => setAuthDialog(true)}
                  visitorMessage="Connectez-vous pour contacter ce fournisseur."
                  pendingMessage="Confirmez votre compte pour contacter ce fournisseur."
                />
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-dashed border-border/80 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <p>
                Échangez directement dans la messagerie TRADELINK. Vérifiez toujours l'identité de
                votre partenaire avant tout engagement financier.
              </p>
            </div>
          </div>
        </div>

        {/* Description + informations clés */}
        {(offer.description || embedVideoUrl) && (
          <div className="mt-12 grid gap-10 border-t border-border/70 pt-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
            <div className="space-y-8">
              {offer.description && (
                <div>
                  <p className="eyebrow text-accent">Description</p>
                  <h2 className="mt-3 font-heading text-3xl leading-tight text-primary">
                    Ce qu'il faut savoir
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground md:text-[15px]">
                    {offer.description}
                  </p>
                </div>
              )}

              {embedVideoUrl && (
                <div>
                  <p className="eyebrow text-accent">Vidéo</p>
                  <div className="mt-3 aspect-video overflow-hidden rounded-[1.4rem] bg-secondary">
                    <iframe
                      src={embedVideoUrl}
                      title="Vidéo produit"
                      className="h-full w-full"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  </div>
                </div>
              )}
            </div>

            <aside>
              <div className="rounded-[1.4rem] border border-border/70 bg-card p-6">
                <p className="eyebrow text-muted-foreground/70">Informations clés</p>
                <dl className="mt-4 divide-y divide-border/60 text-sm">
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Pays</dt>
                    <dd className="font-medium text-primary">{offer.country || 'International'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Capacité</dt>
                    <dd className="font-medium text-primary">
                      {offer.capacity?.toLocaleString('fr-FR')} unités
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Devise</dt>
                    <dd className="font-medium text-primary">{currency}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Mise en ligne</dt>
                    <dd className="font-medium text-primary">
                      {new Date(offer.created_at).toLocaleDateString('fr-FR')}
                    </dd>
                  </div>
                </dl>
              </div>

              <Link
                to="/browse"
                className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary"
              >
                Explorer d'autres offres
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </aside>
          </div>
        )}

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
