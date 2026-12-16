import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Package, MessageCircle, ArrowRight, ArrowUpRight, ShoppingBag } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { PublicProductCard } from '@/components/product/PublicProductCard';

export function PublicListings() {
  const [authDialog, setAuthDialog] = useState(false);
  const [activeTab, setActiveTab] = useState<'offers' | 'requests'>('offers');
  const navigate = useNavigate();
  const { user, isApproved } = useAuth();

  const { data: offers, isLoading: loadingOffers } = useQuery({
    queryKey: ['public-offers'],
    queryFn: async () => {
      const { data: offersData, error } = await supabase
        .from('supplier_offers')
        .select('*')
        .eq('status', 'active')
        .eq('approved', true)
        .order('created_at', { ascending: false })
        .limit(12);

      if (error || !offersData) return [];

      const userIds = [...new Set(offersData.map((o) => o.user_id))];
      if (userIds.length === 0) return [];

      const [{ data: profiles }, { data: roles }] = await Promise.all([
        supabase
          .from('public_profiles')
          .select('id, full_name, company_name, country, city, profile_image')
          .in('id', userIds),
        supabase.from('user_roles').select('user_id, verified').in('user_id', userIds),
      ]);

      const profileMap = new Map((profiles || []).map((p) => [p.id, p]));
      const roleMap = new Map((roles || []).map((r) => [r.user_id, r.verified]));
      return offersData.map((o) => ({
        ...o,
        profile: profileMap.get(o.user_id) || null,
        verified: roleMap.get(o.user_id) || false,
      }));
    },
  });

  const { data: requests, isLoading: loadingRequests } = useQuery({
    queryKey: ['public-requests'],
    queryFn: async () => {
      const { data: reqData, error } = await supabase
        .from('buyer_requests')
        .select('*')
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(12);

      if (error || !reqData) return [];

      const userIds = [...new Set(reqData.map((r) => r.user_id))];
      if (userIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from('public_profiles')
        .select('id, full_name, company_name, country, city')
        .in('id', userIds);

      const profileMap = new Map((profiles || []).map((p) => [p.id, p]));
      return reqData.map((r) => ({ ...r, profile: profileMap.get(r.user_id) || null }));
    },
  });

  const handleContact = async (targetUserId: string) => {
    if (!user) {
      setAuthDialog(true);
      return;
    }

    if (!isApproved) {
      toast.info('Confirmez votre compte pour contacter ce partenaire.');
      return;
    }

    try {
      const { error } = await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: targetUserId,
        message_text: 'Bonjour, je suis intéressé par votre offre. Pouvons-nous en discuter ?',
      });
      if (error) throw error;
      navigate('/messages');
    } catch {
      toast.error('Impossible d’ouvrir la conversation pour le moment.');
    }
  };

  const tabs = [
    { key: 'offers' as const, label: 'Offres fournisseurs', icon: Package, count: offers?.length || 0 },
    { key: 'requests' as const, label: 'Demandes acheteurs', icon: ShoppingBag, count: requests?.length || 0 },
  ];

  return (
    <section className="relative bg-background py-16 md:py-24">
      <div className="container">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent">Le marché en ce moment</p>
            <h2 className="mt-4 font-heading text-4xl leading-[1.05] text-primary md:text-5xl">
              Des opportunités réelles,{' '}
              <em className="italic text-accent">vérifiées.</em>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Les offres de fournisseurs vérifiés et les demandes d'acheteurs actifs, publiées
              par les membres de la plateforme.
            </p>
          </div>
          <Link
            to="/browse"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary transition-colors hover:border-primary/30 hover:bg-secondary"
          >
            Tout explorer
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Sélecteur de catégorie */}
        <div className="mb-8 flex flex-wrap items-center gap-2" role="tablist" aria-label="Type de publication">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all ${
                activeTab === tab.key
                  ? 'bg-primary text-primary-foreground shadow-[0_14px_30px_-20px_hsl(var(--foreground)/0.8)]'
                  : 'border border-border/80 bg-card text-muted-foreground hover:border-primary/30 hover:text-primary'
              }`}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
              {tab.count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    activeTab === tab.key ? 'bg-white/15 text-white' : 'bg-secondary text-primary/70'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'offers' ? (
          <OffersGrid offers={offers} loading={loadingOffers} onContact={handleContact} />
        ) : (
          <RequestsGrid requests={requests} loading={loadingRequests} onContact={handleContact} />
        )}

        {/* Auth Dialog */}
        <Dialog open={authDialog} onOpenChange={setAuthDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Connexion requise</DialogTitle>
              <DialogDescription>
                Veuillez créer un compte ou vous connecter pour contacter ce partenaire.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 pt-2">
              <Button variant="gold" asChild>
                <Link to="/register">
                  Créer un compte
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/login">Se connecter</Link>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}

function OffersGrid({
  offers,
  loading,
  onContact,
}: {
  offers: any[] | undefined;
  loading: boolean;
  onContact: (targetUserId: string) => void;
}) {
  if (loading) return <ListingSkeleton />;
  if (!offers || offers.length === 0) {
    return <EmptyListings message="Aucune offre disponible pour le moment." />;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((offer) => (
        <PublicProductCard
          key={offer.id}
          offer={offer}
          supplier={offer.profile}
          verified={offer.verified}
          onAuthorizedContact={onContact}
          onVisitorContact={() => onContact(offer.user_id)}
          actionLabel="Contacter"
        />
      ))}
    </div>
  );
}

function RequestsGrid({
  requests,
  loading,
  onContact,
}: {
  requests: any[] | undefined;
  loading: boolean;
  onContact: (targetUserId: string) => void;
}) {
  if (loading) return <ListingSkeleton />;
  if (!requests || requests.length === 0) {
    return <EmptyListings message="Aucune demande disponible pour le moment." />;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {requests.map((req) => {
        const profile = req.profile;
        return (
          <Card key={req.id} className="card-hover flex h-full flex-col rounded-[1.4rem] border-border/70 shadow-none">
            <CardContent className="flex h-full flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="eyebrow text-muted-foreground/70">Demande d'achat</p>
                  <h3 className="mt-2 line-clamp-2 font-heading text-[1.35rem] leading-[1.2] text-primary">
                    {req.product_type}
                  </h3>
                </div>
                <Badge variant="secondary" className="shrink-0 rounded-full bg-success/10 text-success">
                  Ouverte
                </Badge>
              </div>

              {req.description && (
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {req.description}
                </p>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3 border-y border-border/60 py-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">Quantité</p>
                  <p className="mt-1 font-heading text-2xl leading-none text-primary">
                    {req.quantity?.toLocaleString('fr-FR')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">Budget</p>
                  <p className="mt-1 font-heading text-2xl leading-none text-primary">
                    {req.budget ? req.budget.toLocaleString('fr-FR') : '—'}
                    {req.budget && <span className="ml-1 text-xs font-semibold text-muted-foreground">USD</span>}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {profile?.city ? `${profile.city}, ` : ''}
                {profile?.country || req.country || 'International'}
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                <p className="min-w-0 truncate text-xs font-semibold text-primary/85">
                  {profile?.company_name || profile?.full_name || 'Acheteur'}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onContact(req.user_id)}
                  className="shrink-0"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Contacter
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ListingSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="overflow-hidden rounded-[1.4rem] border-border/70 shadow-none">
          <Skeleton className="aspect-[4/3] w-full" />
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-7 w-7 rounded-full" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-full rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyListings({ message }: { message: string }) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-border bg-card/60 px-6 py-16 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
        <Package className="h-5 w-5 text-muted-foreground" />
      </span>
      <p className="mt-4 font-heading text-2xl text-primary">{message}</p>
      <p className="mt-2 text-sm text-muted-foreground">De nouvelles publications arrivent bientôt.</p>
    </div>
  );
}
