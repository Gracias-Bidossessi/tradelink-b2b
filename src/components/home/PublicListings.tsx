import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Package, MessageCircle, ArrowRight, ShoppingCart, Megaphone } from 'lucide-react';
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

      const userIds = [...new Set(offersData.map(o => o.user_id))];
      if (userIds.length === 0) return [];

      const [{ data: profiles }, { data: roles }] = await Promise.all([
        supabase
          .from('public_profiles')
          .select('id, full_name, company_name, country, city, profile_image')
          .in('id', userIds),
        supabase
          .from('user_roles')
          .select('user_id, verified')
          .in('user_id', userIds),
      ]);

      const profileMap = new Map((profiles || []).map(p => [p.id, p]));
      const roleMap = new Map((roles || []).map(r => [r.user_id, r.verified]));
      return offersData.map(o => ({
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

      const userIds = [...new Set(reqData.map(r => r.user_id))];
      if (userIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from('public_profiles')
        .select('id, full_name, company_name, country, city')
        .in('id', userIds);

      const profileMap = new Map((profiles || []).map(p => [p.id, p]));
      return reqData.map(r => ({ ...r, profile: profileMap.get(r.user_id) || null }));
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
    { key: 'requests' as const, label: 'Demandes acheteurs', icon: ShoppingCart, count: requests?.length || 0 },
  ];

  return (
    <section className="py-12 md:py-20 bg-background">
      <div className="container">
        <div className="text-center mb-8">
          <Badge variant="secondary" className="mb-3 px-3 py-1">
            <Megaphone className="h-3.5 w-3.5 mr-1.5" />
            Publications récentes
          </Badge>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Explorez les opportunités</h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-sm">
            Découvrez les offres de fournisseurs vérifiés et les demandes d'acheteurs actifs.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-2 mb-8">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
              {tab.count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.key ? 'bg-white/20' : 'bg-accent/20 text-accent'
                }`}>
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

function OffersGrid({ offers, loading, onContact }: { offers: any[] | undefined; loading: boolean; onContact: (targetUserId: string) => void }) {
  if (loading) return <ListingSkeleton />;
  if (!offers || offers.length === 0) return <EmptyListings message="Aucune offre disponible pour le moment." />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

function RequestsGrid({ requests, loading, onContact }: { requests: any[] | undefined; loading: boolean; onContact: (targetUserId: string) => void }) {
  if (loading) return <ListingSkeleton />;
  if (!requests || requests.length === 0) return <EmptyListings message="Aucune demande disponible pour le moment." />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {requests.map((req) => {
        const profile = req.profile;
        return (
          <Card key={req.id} className="card-hover border group">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">
                    {profile?.company_name || profile?.full_name || 'Acheteur'}
                  </h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3" />
                    {profile?.city ? `${profile.city}, ` : ''}{profile?.country || req.country || 'International'}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs flex-shrink-0">{req.product_type}</Badge>
              </div>

              {req.description && (
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{req.description}</p>
              )}

              <div className="flex flex-wrap gap-2 mb-4 text-xs">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Package className="h-3 w-3" />
                  Qté : {req.quantity?.toLocaleString()}
                </span>
                {req.budget && (
                  <span className="flex items-center gap-1 text-accent font-medium">
                    Budget : {req.budget?.toLocaleString()} USD
                  </span>
                )}
              </div>

              <Button size="sm" variant="outline" className="w-full" onClick={() => onContact(req.user_id)}>
                <MessageCircle className="h-3.5 w-3.5 mr-1.5" />
                Contacter
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ListingSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="border overflow-hidden">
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

function EmptyListings({ message }: { message: string }) {
  return (
    <div className="text-center py-12">
      <Package className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
      <p className="text-muted-foreground text-sm">{message}</p>
      <p className="text-xs text-muted-foreground/60 mt-1">De nouvelles publications arrivent bientôt.</p>
    </div>
  );
}
