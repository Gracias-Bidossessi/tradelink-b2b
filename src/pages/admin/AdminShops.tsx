import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { toast } from 'sonner';
import { Store, CheckCircle, XCircle, Ban, Eye, ArrowLeft, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface ShopRow {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  banner_url: string | null;
  description: string | null;
  country: string | null;
  city: string | null;
  status: string;
  views_count: number;
  created_at: string;
  owner_id: string;
  owner_name?: string;
  owner_email?: string;
}

export default function AdminShops() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [shops, setShops] = useState<ShopRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState('pending');

  const isSuperAdmin = profile?.email === 'lokogratias1@gmail.com';

  useEffect(() => { fetchShops(); }, []);

  const fetchShops = async () => {
    try {
      const { data, error } = await supabase.from('shops').select('*').order('created_at', { ascending: false });
      if (error) throw error;

      const ownerIds = [...new Set((data || []).map(s => s.owner_id))];
      const { data: profiles } = await supabase.from('profiles').select('id, full_name, email').in('id', ownerIds);

      const enriched = (data || []).map(s => {
        const owner = profiles?.find(p => p.id === s.owner_id);
        return { ...s, owner_name: owner?.full_name, owner_email: owner?.email };
      });
      setShops(enriched as ShopRow[]);
    } catch {
      toast.error('Erreur de chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase.from('shops').update({ status: status as any }).eq('id', id);
      if (error) throw error;
      setShops(shops.map(s => s.id === id ? { ...s, status } : s));
      toast.success(`Boutique ${status === 'approved' ? 'approuvée' : status === 'suspended' ? 'suspendue' : status === 'rejected' ? 'refusée' : status}`);
    } catch {
      toast.error('Erreur');
    }
  };

  const deleteShop = async (id: string) => {
    if (!confirm('Supprimer cette boutique définitivement ?')) return;
    try {
      const { error } = await supabase.from('shops').delete().eq('id', id);
      if (error) throw error;
      setShops(shops.filter(s => s.id !== id));
      toast.success('Boutique supprimée');
    } catch {
      toast.error('Erreur');
    }
  };

  if (isLoading) {
    return <AppLayout><LoadingSpinner size="lg" text="Chargement..." className="py-20" /></AppLayout>;
  }

  const filtered = tab === 'all' ? shops : shops.filter(s => s.status === tab);
  const counts = { pending: shops.filter(s => s.status === 'pending').length, approved: shops.filter(s => s.status === 'approved').length, suspended: shops.filter(s => s.status === 'suspended').length };

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; variant: any }> = {
      pending: { label: 'En attente', variant: 'warning' },
      approved: { label: 'Approuvée', variant: 'success' },
      suspended: { label: 'Suspendue', variant: 'destructive' },
      rejected: { label: 'Refusée', variant: 'destructive' },
    };
    const s = map[status] || { label: status, variant: 'outline' };
    return <Badge variant={s.variant}>{s.label}</Badge>;
  };

  return (
    <AppLayout>
      <div className="container max-w-6xl py-8 md:py-12">
        <div className="mb-8 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin')} aria-label="Retour à l'administration"><ArrowLeft className="h-4 w-4" /></Button>
          <div>
            <p className="eyebrow text-accent">Administration</p>
            <h1 className="mt-2 font-heading text-4xl leading-[1.05] text-primary">Boutiques</h1>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="m-4 mb-0">
                <TabsTrigger value="pending">En attente ({counts.pending})</TabsTrigger>
                <TabsTrigger value="approved">Approuvées ({counts.approved})</TabsTrigger>
                <TabsTrigger value="suspended">Suspendu ({counts.suspended})</TabsTrigger>
                <TabsTrigger value="all">Toutes ({shops.length})</TabsTrigger>
              </TabsList>

              {['pending', 'approved', 'suspended', 'all'].map(t => (
                <TabsContent key={t} value={t} className="p-4 space-y-4">
                  {filtered.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">Aucune boutique</p>
                  ) : filtered.map(shop => (
                    <div key={shop.id} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg border border-border">
                      <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                        {shop.logo_url ? <img src={shop.logo_url} alt="" className="w-full h-full object-cover" /> : <Store className="w-full h-full p-3 text-muted-foreground" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold">{shop.name}</h3>
                        <p className="text-sm text-muted-foreground">{shop.owner_name} {isSuperAdmin && shop.owner_email ? `(${shop.owner_email})` : ''}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {statusBadge(shop.status)}
                          {shop.country && <Badge variant="outline" className="text-xs">{shop.city ? `${shop.city}, ` : ''}{shop.country}</Badge>}
                          <span className="text-xs text-muted-foreground">{shop.views_count} vues</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {shop.status === 'approved' && (
                          <Button size="sm" variant="outline" asChild><Link to={`/shops/${shop.slug}`}><Eye className="h-4 w-4 mr-1" />Voir</Link></Button>
                        )}
                        {shop.status === 'pending' && (
                          <Button size="sm" variant="success" onClick={() => updateStatus(shop.id, 'approved')}><CheckCircle className="h-4 w-4 mr-1" />Approuver</Button>
                        )}
                        {shop.status === 'pending' && (
                          <Button size="sm" variant="destructive" onClick={() => updateStatus(shop.id, 'rejected')}><XCircle className="h-4 w-4 mr-1" />Refuser</Button>
                        )}
                        {shop.status === 'approved' && (
                          <Button size="sm" variant="outline" onClick={() => updateStatus(shop.id, 'suspended')}><Ban className="h-4 w-4 mr-1" />Suspendre</Button>
                        )}
                        {shop.status === 'suspended' && (
                          <Button size="sm" variant="outline" onClick={() => updateStatus(shop.id, 'approved')}><CheckCircle className="h-4 w-4 mr-1" />Réactiver</Button>
                        )}
                        {isSuperAdmin && (
                          <Button size="sm" variant="destructive" onClick={() => deleteShop(shop.id)}><Trash2 className="h-4 w-4" /></Button>
                        )}
                      </div>
                    </div>
                  ))}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
