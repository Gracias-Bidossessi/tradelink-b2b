import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { ImageCarousel } from '@/components/common/ImageCarousel';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  Users, Package, ShoppingBag, TrendingUp, CheckCircle, XCircle, Shield, Eye, Trash2, DollarSign, Store,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface UserWithRole {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  status: 'pending' | 'approved' | 'blocked';
  profile_image: string | null;
  created_at: string;
  company_name: string | null;
  role?: 'admin' | 'buyer' | 'supplier';
  verified?: boolean;
}

interface OfferForReview {
  id: string;
  product_type: string;
  description: string | null;
  capacity: number;
  price_min: number | null;
  price_max: number | null;
  country: string | null;
  product_images: string[] | null;
  product_image: string | null;
  video_url: string | null;
  status: string;
  approved: boolean;
  created_at: string;
  user_id: string;
  supplier_name: string;
}

const SUPER_ADMIN_EMAIL = 'lokogratias1@gmail.com';

export default function AdminDashboard() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [offers, setOffers] = useState<OfferForReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);

  const isSuperAdmin = profile?.email === SUPER_ADMIN_EMAIL;

  const stats = [
    { label: 'Utilisateurs', value: users.length, icon: Users },
    { label: 'En attente', value: users.filter((u) => u.status === 'pending').length, icon: ShoppingBag },
    { label: 'Fournisseurs vérifiés', value: users.filter((u) => u.role === 'supplier' && u.verified).length, icon: Package },
    { label: 'Produits à valider', value: offers.filter((o) => !o.approved).length, icon: TrendingUp },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch profiles
      const { data: profiles, error: pErr } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (pErr) throw pErr;

      // Fetch roles
      const { data: roles, error: rErr } = await supabase.from('user_roles').select('*');
      if (rErr) throw rErr;

      const usersWithRoles = (profiles || []).map((p) => {
        const role = roles?.find((r) => r.user_id === p.id);
        return { ...p, role: role?.role as any, verified: role?.verified || false };
      });
      setUsers(usersWithRoles);

      // Fetch all offers for admin review
      const { data: offersData, error: oErr } = await supabase.from('supplier_offers').select('*').order('created_at', { ascending: false });
      if (oErr) throw oErr;

      const offersWithSupplier = (offersData || []).map((o) => {
        const supplierProfile = usersWithRoles.find((u) => u.id === o.user_id);
        return {
          ...o,
          approved: o.approved || false,
          video_url: o.video_url || null,
          supplier_name: supplierProfile?.company_name || supplierProfile?.full_name || 'Inconnu',
        };
      });
      setOffers(offersWithSupplier);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Erreur de chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserStatus = async (userId: string, status: 'approved' | 'blocked') => {
    try {
      const { error } = await supabase.from('profiles').update({ status }).eq('id', userId);
      if (error) throw error;
      setUsers(users.map((u) => (u.id === userId ? { ...u, status } : u)));
      toast.success(`Utilisateur ${status === 'approved' ? 'approuvé' : 'bloqué'}`);
    } catch {
      toast.error('Erreur de mise à jour');
    }
  };

  const verifySupplier = async (userId: string, verified: boolean) => {
    try {
      const { error } = await supabase.from('user_roles').update({ verified }).eq('user_id', userId);
      if (error) throw error;
      setUsers(users.map((u) => (u.id === userId ? { ...u, verified } : u)));
      toast.success(`Fournisseur ${verified ? 'vérifié' : 'non vérifié'}`);
    } catch {
      toast.error('Erreur de mise à jour');
    }
  };

  const changeUserRole = async (target: UserWithRole, newRole: 'buyer' | 'supplier') => {
    if (target.role === newRole) return;
    try {
      const { data: existing, error: existingError } = await supabase
        .from('user_roles')
        .select('id')
        .eq('user_id', target.id)
        .maybeSingle();
      if (existingError) throw existingError;

      const nextVerified = newRole === 'supplier' ? !!target.verified : false;

      if (existing) {
        const { error } = await supabase
          .from('user_roles')
          .update({ role: newRole, verified: nextVerified })
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_roles')
          .insert({ user_id: target.id, role: newRole, verified: false });
        if (error) throw error;
      }

      const updated = { ...target, role: newRole, verified: nextVerified };
      setUsers(users.map((u) => (u.id === target.id ? updated : u)));
      setSelectedUser(updated);
      toast.success(`Rôle mis à jour : ${newRole === 'supplier' ? 'Fournisseur' : 'Acheteur'}`);
    } catch (error: any) {
      toast.error(error?.message || 'Erreur de mise à jour du rôle');
    }
  };

  const approveOffer = async (offerId: string) => {
    try {
      const { error } = await supabase
        .from('supplier_offers')
        .update({ status: 'active', approved: true })
        .eq('id', offerId);
      if (error) throw error;
      setOffers(offers.map((o) => (o.id === offerId ? { ...o, status: 'active', approved: true } : o)));
      toast.success('Produit approuvé et publié');
    } catch {
      toast.error('Erreur');
    }
  };

  const rejectOffer = async (offerId: string) => {
    try {
      const { error } = await supabase.from('supplier_offers').delete().eq('id', offerId);
      if (error) throw error;
      setOffers(offers.filter((o) => o.id !== offerId));
      toast.success('Produit supprimé');
    } catch {
      toast.error('Erreur');
    }
  };

  const getInitials = (name: string) => name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const filteredUsers = users.filter((u) => {
    if (activeTab === 'pending') return u.status === 'pending';
    if (activeTab === 'suppliers') return u.role === 'supplier';
    if (activeTab === 'buyers') return u.role === 'buyer';
    if (activeTab === 'products') return false; // handled separately
    return true;
  });

  const pendingOffers = offers.filter((o) => !o.approved);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="container py-6">
          <LoadingSpinner size="lg" text="Chargement..." className="py-20" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container max-w-6xl py-8 md:py-12">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-accent">Administration</p>
            <h1 className="mt-3 font-heading text-4xl leading-[1.05] text-primary md:text-5xl">Piloter la plateforme</h1>
            <p className="mt-2 text-sm text-muted-foreground">Gestion des utilisateurs, des offres et des boutiques.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => navigate('/admin/shops')}>
              <Store className="h-4 w-4 mr-2" />
              Boutiques
            </Button>
            <Button variant="outline" onClick={() => navigate('/admin/finance')}>
              <DollarSign className="h-4 w-4 mr-2" />
              Finance
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon }) => (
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
          ))}
        </div>

        <Card className="rounded-[1.5rem] border-border/70 shadow-none">
          <CardContent className="p-0">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="m-4 mb-0">
                <TabsTrigger value="pending">En attente ({users.filter((u) => u.status === 'pending').length})</TabsTrigger>
                <TabsTrigger value="products">Produits ({pendingOffers.length})</TabsTrigger>
                <TabsTrigger value="suppliers">Fournisseurs</TabsTrigger>
                <TabsTrigger value="buyers">Acheteurs</TabsTrigger>
                <TabsTrigger value="all">Tous</TabsTrigger>
              </TabsList>

              {/* Products Tab */}
              <TabsContent value="products" className="p-4 space-y-4">
                {pendingOffers.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">Aucun produit en attente</p>
                ) : (
                  pendingOffers.map((offer) => {
                    const images = [
                      ...(offer.product_image ? [offer.product_image] : []),
                      ...(offer.product_images || []),
                    ].filter((img, i, arr) => arr.indexOf(img) === i);

                    return (
                      <div key={offer.id} className="border border-border rounded-lg p-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                          {images.length > 0 && (
                            <div className="w-full sm:w-40 h-32 flex-shrink-0">
                              <ImageCarousel images={images} className="h-32" showThumbnails={false} />
                            </div>
                          )}
                          <div className="flex-1">
                            <h3 className="font-semibold">{offer.product_type}</h3>
                            <p className="text-sm text-muted-foreground">{offer.supplier_name}</p>
                            {offer.description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{offer.description}</p>
                            )}
                            <div className="flex flex-wrap gap-2 mt-2">
                              <Badge variant="outline">{offer.country}</Badge>
                              <Badge variant="outline">Capacité: {offer.capacity}</Badge>
                              {offer.price_min != null && <Badge variant="outline">${offer.price_min} - ${offer.price_max}</Badge>}
                            </div>
                          </div>
                          <div className="flex sm:flex-col gap-2">
                            <Button size="sm" variant="success" onClick={() => approveOffer(offer.id)}>
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approuver
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => rejectOffer(offer.id)}>
                              <Trash2 className="h-4 w-4 mr-1" />
                              Supprimer
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </TabsContent>

              {/* User Tabs */}
              {['pending', 'suppliers', 'buyers', 'all'].map((tab) => (
                <TabsContent key={tab} value={tab} className="p-4 space-y-4">
                  {filteredUsers.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">Aucun utilisateur</p>
                  ) : (
                    filteredUsers.map((u) => (
                      <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-border">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={u.profile_image || ''} />
                            <AvatarFallback className="bg-primary text-primary-foreground">{getInitials(u.full_name)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{u.full_name}</h3>
                              {u.verified && <VerifiedBadge size="sm" />}
                            </div>
                            {isSuperAdmin && <p className="text-sm text-muted-foreground">{u.email}</p>}
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="capitalize text-xs">{u.role || 'N/A'}</Badge>
                              <StatusBadge status={u.status} />
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-11 sm:ml-0">
                          <Button size="sm" variant="ghost" onClick={() => setSelectedUser(u)}>
                            <Eye className="h-4 w-4 mr-1" />
                            Détails
                          </Button>
                          {u.status === 'pending' && (
                            <>
                              <Button size="sm" variant="success" onClick={() => updateUserStatus(u.id, 'approved')}>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Approuver
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => updateUserStatus(u.id, 'blocked')}>
                                <XCircle className="h-4 w-4 mr-1" />
                                Bloquer
                              </Button>
                            </>
                          )}
                          {u.role === 'supplier' && u.status === 'approved' && !u.verified && (
                            <Button size="sm" variant="gold" onClick={() => verifySupplier(u.id, true)}>
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Vérifier
                            </Button>
                          )}
                          {u.role === 'supplier' && u.verified && (
                            <Button size="sm" variant="outline" onClick={() => verifySupplier(u.id, false)}>Retirer vérification</Button>
                          )}
                          {u.status === 'blocked' && (
                            <Button size="sm" variant="outline" onClick={() => updateUserStatus(u.id, 'approved')}>Débloquer</Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Super Admin User Detail Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Détails utilisateur (Super Admin)</DialogTitle>
            <DialogDescription>Informations confidentielles - accès restreint</DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Nom complet</p>
                  <p className="font-medium">{selectedUser.full_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedUser.email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Téléphone</p>
                  <p className="font-medium">{selectedUser.phone || 'Non renseigné'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Pays</p>
                  <p className="font-medium">{selectedUser.country || 'Non renseigné'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Entreprise</p>
                  <p className="font-medium">{selectedUser.company_name || 'Non renseigné'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Rôle</p>
                  <p className="font-medium capitalize">{selectedUser.role || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Statut</p>
                  <StatusBadge status={selectedUser.status} />
                </div>
                <div>
                  <p className="text-muted-foreground">Inscrit le</p>
                  <p className="font-medium">{new Date(selectedUser.created_at).toLocaleDateString('fr')}</p>
                </div>
              </div>
              {selectedUser.role !== 'admin' && (
                <div className="border-t pt-3">
                  <p className="text-sm text-muted-foreground mb-2">Attribuer un rôle</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={selectedUser.role === 'buyer' ? 'default' : 'outline'}
                      onClick={() => changeUserRole(selectedUser, 'buyer')}
                    >
                      Acheteur
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedUser.role === 'supplier' ? 'default' : 'outline'}
                      onClick={() => changeUserRole(selectedUser, 'supplier')}
                    >
                      Fournisseur
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Un fournisseur doit ensuite être approuvé puis vérifié pour publier ses offres.
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
