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
  const { user, isBuyer, isApproved, isPending } = useAuth();
  const isReadOnly = !user || isPending || !isApproved;
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeTab, setActiveTab] = useState('offers');

  // Debounce search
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

  const offers = offersData?.pages.flatMap(p => p.items) || [];
  const requests = requestsData?.pages.flatMap(p => p.items) || [];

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
      <div className="container py-6">
        {isPending && <div className="mb-4"><PendingBanner /></div>}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-4">Marketplace</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher produits, fournisseurs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="offers" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Offres
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              Demandes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="offers" className="space-y-4">
            {offersLoading ? (
              <OffersSkeleton />
            ) : offers.length === 0 ? (
              <EmptyState icon={Package} title="Aucune offre trouvée" description="Ajustez votre recherche." />
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              <EmptyState icon={ShoppingBag} title="Aucune demande trouvée" description="Ajustez votre recherche." />
            ) : (
              <>
                {requests.map((req: any) => (
                  <Card key={req.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold mb-1">{req.profile?.company_name || req.profile?.full_name || 'Acheteur'}</h3>
                          <p className="text-lg font-medium text-accent">{req.product_type}</p>
                        </div>
                        <Badge variant="secondary" className="bg-success/10 text-success">Ouvert</Badge>
                      </div>
                      {req.description && <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{req.description}</p>}
                      <div className="flex flex-wrap gap-2 mb-3">
                        <Badge variant="secondary"><MapPin className="h-3 w-3 mr-1" />{req.country}</Badge>
                        <Badge variant="outline">Qté: {req.quantity}</Badge>
                        {req.budget && <Badge variant="outline">Budget: {req.budget} USD</Badge>}
                      </div>
                      {!isReadOnly ? (
                        <Button size="sm" variant="gold" className="w-full sm:w-auto" onClick={() => handleContact(req.user_id)}>
                          <MessageCircle className="h-4 w-4 mr-2" />Proposer une offre
                        </Button>
                      ) : isPending ? (
                        <Button size="sm" variant="outline" className="w-full sm:w-auto opacity-60" disabled>
                          <Lock className="h-4 w-4 mr-2" />Validation requise
                        </Button>
                      ) : null}
                    </CardContent>
                  </Card>
                ))}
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
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <Skeleton className="h-44 w-full" />
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-7 w-7 rounded-full" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-8 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
