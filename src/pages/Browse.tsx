import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useInfiniteOffers, useInfiniteRequests } from '@/hooks/useInfiniteOffers';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyState } from '@/components/common/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, MapPin, Package, ShoppingBag, MessageCircle, Lock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PendingBanner } from '@/components/common/PendingBanner';
import { PublicProductCard } from '@/components/product/PublicProductCard';

function useIntersectionObserver(callback: () => void, enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!enabled || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) callback(); },
      { rootMargin: '200px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [callback, enabled]);
  return ref;
}

export default function Browse() {
  const { user, isApproved, isPending } = useAuth();
  const isReadOnly = !user || isPending || !isApproved;
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeTab, setActiveTab] = useState('offers');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const {
    data: offersData,
    isLoading: offersLoading,
    fetchNextPage: fetchMoreOffers,
    hasNextPage: hasMoreOffers,
    isFetchingNextPage: fetchingMoreOffers,
  } = useInfiniteOffers(debouncedSearch);

  const {
    data: requestsData,
    isLoading: requestsLoading,
    fetchNextPage: fetchMoreRequests,
    hasNextPage: hasMoreRequests,
    isFetchingNextPage: fetchingMoreRequests,
  } = useInfiniteRequests(debouncedSearch);

  const offers = offersData?.pages.flatMap((p) => p.items) || [];
  const requests = requestsData?.pages.flatMap((p) => p.items) || [];

  const loadMoreOffers = useCallback(() => { if (hasMoreOffers) fetchMoreOffers(); }, [hasMoreOffers, fetchMoreOffers]);
  const loadMoreRequests = useCallback(() => { if (hasMoreRequests) fetchMoreRequests(); }, [hasMoreRequests, fetchMoreRequests]);

  const offersEndRef = useIntersectionObserver(loadMoreOffers, !!hasMoreOffers && !fetchingMoreOffers);
  const requestsEndRef = useIntersectionObserver(loadMoreRequests, !!hasMoreRequests && !fetchingMoreRequests);

  const handleContact = async (targetUserId: string) => {
    if (!user) {
      toast.error('Veuillez vous connecter pour contacter ce partenaire.');
      navigate('/login');
      return;
    }
    if (isReadOnly) {
      toast.error('Votre compte est en cours de validation.');
      return;
    }
    try {
      const { error } = await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: targetUserId,
        message_text: 'Bonjour, je suis intéressé par votre offre. Pouvons-nous en discuter ?',
      });
      if (error) throw error;
    } catch {
      toast.error("Impossible d'envoyer le message pour le moment.");
      return;
    }
    navigate('/messages');
  };

  return (
    <AppLayout>
      <section className="border-b border-border/70 bg-secondary/35">
        <div className="container py-10 md:py-14">
          {isPending && <div className="mb-5"><PendingBanner /></div>}
          <p className="eyebrow text-accent">Explorer</p>
          <h1 className="mt-4 font-heading text-4xl leading-[1.05] text-primary md:text-5xl">
            Le marché, en toute clarté.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Parcourez les offres des fournisseurs vérifiés et les demandes des acheteurs actifs.
            Affinez avec la recherche, puis entrez directement en contact.
          </p>
        </div>
      </section>

      <div className="container py-8 md:py-12">
        <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Rechercher une offre ou une demande"
              placeholder="Rechercher un produit…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 rounded-full border-border/70 bg-card pl-12 pr-4 text-base shadow-none"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {debouncedSearch
              ? `Résultats pour « ${debouncedSearch} »`
              : 'Des opportunités publiées par les membres.'}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 grid h-12 w-full grid-cols-2 rounded-full border border-border/70 bg-secondary/60 p-1 md:w-fit">
            <TabsTrigger
              value="offers"
              className="flex h-10 items-center gap-2 rounded-full px-5 text-[11px] font-semibold uppercase tracking-[0.12em] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
            >
              <Package className="h-3.5 w-3.5" />
              Offres
              {offers.length > 0 && <span className="text-[10px] font-semibold opacity-70">{offers.length}</span>}
            </TabsTrigger>
            <TabsTrigger
              value="requests"
              className="flex h-10 items-center gap-2 rounded-full px-5 text-[11px] font-semibold uppercase tracking-[0.12em] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Demandes
              {requests.length > 0 && <span className="text-[10px] font-semibold opacity-70">{requests.length}</span>}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="offers" className="space-y-4">
            {offersLoading ? (
              <OffersSkeleton />
            ) : offers.length === 0 ? (
              <div className="rounded-[1.75rem] border border-dashed border-border bg-card/60 px-6 py-16 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                  <Package className="h-5 w-5 text-muted-foreground" />
                </span>
                <p className="mt-4 font-heading text-2xl text-primary">Aucune offre trouvée</p>
                <p className="mt-2 text-sm text-muted-foreground">Essayez un autre terme ou effacez la recherche.</p>
              </div>
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {offers.map((offer: any) => (
                    <PublicProductCard
                      key={offer.id}
                      offer={offer}
                      supplier={offer.profile}
                      verified={offer.verified}
                      onAuthorizedContact={handleContact}
                      onVisitorContact={() => {
                        toast.info('Connectez-vous ou confirmez votre compte pour contacter ce fournisseur.');
                      }}
                    />
                  ))}
                </div>
                {fetchingMoreOffers && (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin text-accent" />
                  </div>
                )}
                <div ref={offersEndRef} />
              </>
            )}
          </TabsContent>

          <TabsContent value="requests" className="space-y-4">
            {requestsLoading ? (
              <OffersSkeleton />
            ) : requests.length === 0 ? (
              <div className="rounded-[1.75rem] border border-dashed border-border bg-card/60 px-6 py-16 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                  <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                </span>
                <p className="mt-4 font-heading text-2xl text-primary">Aucune demande trouvée</p>
                <p className="mt-2 text-sm text-muted-foreground">Essayez un autre terme ou effacez la recherche.</p>
              </div>
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {requests.map((req: any) => (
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
                              {req.budget && (
                                <span className="ml-1 text-xs font-semibold text-muted-foreground">USD</span>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          {req.profile?.country || req.country || 'International'}
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                          <p className="min-w-0 truncate text-xs font-semibold text-primary/85">
                            {req.profile?.company_name || req.profile?.full_name || 'Acheteur'}
                          </p>
                          {!isReadOnly ? (
                            <Button size="sm" variant="outline" onClick={() => handleContact(req.user_id)}>
                              <MessageCircle className="h-3.5 w-3.5" />
                              Proposer une offre
                            </Button>
                          ) : isPending ? (
                            <Button size="sm" variant="outline" className="opacity-60" disabled>
                              <Lock className="h-3.5 w-3.5" />
                              Validation requise
                            </Button>
                          ) : null}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {fetchingMoreRequests && (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin text-accent" />
                  </div>
                )}
                <div ref={requestsEndRef} />
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

function OffersSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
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
