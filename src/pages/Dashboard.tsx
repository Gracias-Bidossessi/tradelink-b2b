import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PendingBanner } from '@/components/common/PendingBanner';
import {
  ShoppingBag,
  Package,
  MessageCircle,
  Users,
  FileText,
  ArrowRight,
  Store,
  Lock,
  Plus,
} from 'lucide-react';

interface StatCard {
  label: string;
  value: number;
}

export default function Dashboard() {
  const { user, profile, userRole, isAdmin, isBuyer, isSupplier, isVerifiedSupplier, isApproved, isPending } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats', user?.id, userRole?.role],
    enabled: !!user,
    queryFn: async (): Promise<StatCard[]> => {
      const count = async (promise: PromiseLike<{ count: number | null; error: unknown }>) => {
        const { count: c, error } = await promise;
        if (error) throw error;
        return c ?? 0;
      };

      if (isAdmin) {
        const [people, pendingOffers, shops] = await Promise.all([
          count(supabase.from('profiles').select('id', { count: 'exact', head: true })),
          count(supabase.from('supplier_offers').select('id', { count: 'exact', head: true }).eq('approved', false)),
          count(supabase.from('shops').select('id', { count: 'exact', head: true })),
        ]);
        return [
          { label: 'Utilisateurs', value: people },
          { label: 'Offres à valider', value: pendingOffers },
          { label: 'Boutiques', value: shops },
        ];
      }

      if (isSupplier) {
        const [total, published, openRequests, msgs] = await Promise.all([
          count(supabase.from('supplier_offers').select('id', { count: 'exact', head: true }).eq('user_id', user!.id)),
          count(supabase.from('supplier_offers').select('id', { count: 'exact', head: true }).eq('user_id', user!.id).eq('approved', true).eq('status', 'active')),
          count(supabase.from('buyer_requests').select('id', { count: 'exact', head: true }).eq('status', 'open')),
          count(supabase.from('messages').select('id', { count: 'exact', head: true }).or(`sender_id.eq.${user!.id},receiver_id.eq.${user!.id}`)),
        ]);
        return [
          { label: 'Mes offres', value: total },
          { label: 'Offres publiées', value: published },
          { label: 'Demandes ouvertes', value: openRequests },
          { label: 'Messages', value: msgs },
        ];
      }

      const [requests, openRequests, msgs, offers] = await Promise.all([
        count(supabase.from('buyer_requests').select('id', { count: 'exact', head: true }).eq('user_id', user!.id)),
        count(supabase.from('buyer_requests').select('id', { count: 'exact', head: true }).eq('user_id', user!.id).eq('status', 'open')),
        count(supabase.from('messages').select('id', { count: 'exact', head: true }).or(`sender_id.eq.${user!.id},receiver_id.eq.${user!.id}`)),
        count(supabase.from('supplier_offers').select('id', { count: 'exact', head: true }).eq('status', 'active').eq('approved', true)),
      ]);
      return [
        { label: 'Mes demandes', value: requests },
        { label: 'Demandes ouvertes', value: openRequests },
        { label: 'Messages', value: msgs },
        { label: 'Offres publiées', value: offers },
      ];
    },
  });

  const { data: recentMessages } = useQuery({
    queryKey: ['dashboard-recent-messages', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('id, message_text, created_at, sender_id')
        .or(`sender_id.eq.${user!.id},receiver_id.eq.${user!.id}`)
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
  });

  const statIcons = [FileText, Package, MessageCircle, ShoppingBag];

  return (
    <AppLayout>
      <div className="container max-w-6xl py-8 md:py-12">
        {/* Welcome Header */}
        <div className="mb-8">
          <p className="eyebrow mb-3 text-accent">Votre espace</p>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="font-heading text-3xl leading-[1.05] text-primary md:text-5xl">
              Bonjour, {profile?.full_name?.split(' ')[0] || 'Utilisateur'}.
            </h1>
            {isVerifiedSupplier && <VerifiedBadge />}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {userRole?.role === 'buyer' ? 'Acheteur' : userRole?.role === 'supplier' ? 'Fournisseur' : userRole?.role || 'Utilisateur'}
            </Badge>
            {profile?.status && <StatusBadge status={profile.status} />}
          </div>
        </div>

        {/* Pending banner */}
        {isPending && <div className="mb-6"><PendingBanner /></div>}

        {/* Quick Actions */}
        <h2 className="mb-3 font-heading text-2xl text-primary">Raccourcis</h2>
        <div className="grid grid-cols-2 gap-4 mb-8">
          {isBuyer && isApproved && (
            <Button variant="gold" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/requests/new">
                <Plus className="h-5 w-5" />
                <span>Nouvelle demande</span>
              </Link>
            </Button>
          )}
          {isSupplier && isVerifiedSupplier && (
            <>
              <Button variant="gold" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/my-shop">
                  <Store className="h-5 w-5" />
                  <span>Ma Boutique</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/offers/new">
                  <Plus className="h-5 w-5" />
                  <span>Nouveau Produit</span>
                </Link>
              </Button>
            </>
          )}
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
            <Link to="/browse">
              <ShoppingBag className="h-5 w-5" />
              <span>Explorer</span>
            </Link>
          </Button>
          {isPending ? (
            <Button variant="outline" className="h-auto py-4 flex-col gap-2 opacity-60" disabled>
              <Lock className="h-5 w-5" />
              <span>Messages 🔒</span>
            </Button>
          ) : (
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/messages">
                <MessageCircle className="h-5 w-5" />
                <span>Messages</span>
              </Link>
            </Button>
          )}
          {isAdmin && (
            <Button variant="outline" className="h-auto py-4 flex-col gap-2 col-span-2" asChild>
              <Link to="/admin">
                <Users className="h-5 w-5" />
                <span>Administration</span>
              </Link>
            </Button>
          )}
        </div>

        {/* Statistiques réelles (issues de la base, plus de valeurs de démonstration) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {(stats || []).map(({ label, value }, index) => {
            const Icon = statIcons[index % statIcons.length];
            return (
              <Card key={label} className="rounded-[1.4rem] border-border/70 shadow-none">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="font-heading text-3xl leading-none text-primary">{value}</p>
                      <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Activité récente réelle */}
        <Card className="rounded-[1.5rem] border-border/70 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-heading text-2xl">Activité récente</CardTitle>
              <CardDescription>Vos derniers échanges</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/messages">
                Voir les messages <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!recentMessages || recentMessages.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">Aucune activité récente pour le moment.</p>
            ) : (
              <div className="space-y-3">
                {recentMessages.map((m) => (
                  <div key={m.id} className="flex items-start gap-4 rounded-xl p-3 transition-colors hover:bg-secondary/50">
                    <div className="w-2 h-2 rounded-full bg-accent mt-2" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{m.message_text}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(m.created_at).toLocaleString('fr-FR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
