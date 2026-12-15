import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { toast } from 'sonner';
import { Loader2, Store, Upload, Save, Eye, Package, Plus, BarChart3, ImageIcon } from 'lucide-react';
import { CURRENCIES } from '@/lib/currencies';
import { Link } from 'react-router-dom';

const CATEGORIES = [
  'Produits agricoles', 'Électronique', 'Textile & Habillement', 'Matériaux de construction',
  'Machines industrielles', 'Produits alimentaires', 'Cosmétiques & Beauté', 'Énergie solaire',
  'Pièces automobiles', 'Produits pharmaceutiques', 'Artisanat', 'Autres',
];

const COUNTRIES = [
  'Bénin', 'Ghana', 'Nigeria', 'Sénégal', 'Côte d\'Ivoire', 'Togo', 'Cameroun',
  'Mali', 'Burkina Faso', 'Niger', 'Guinée', 'Congo', 'Kenya', 'Tanzanie',
  'Afrique du Sud', 'Maroc', 'Tunisie', 'Égypte', 'France', 'Chine', 'Inde', 'Autres',
];

interface Shop {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  banner_url: string | null;
  description: string | null;
  categories: string[];
  country: string;
  city: string | null;
  currency: string;
  whatsapp_contact: string | null;
  availability: string | null;
  status: string;
  views_count: number;
  created_at: string;
}

export default function MyShop() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const logoRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  const [shop, setShop] = useState<Shop | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [products, setProducts] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: '',
    description: '',
    country: 'Bénin',
    city: '',
    currency: 'XOF',
    whatsapp_contact: '',
    availability: '',
    categories: [] as string[],
  });

  useEffect(() => {
    if (user) fetchShop();
  }, [user]);

  const fetchShop = async () => {
    try {
      setLoadError(false);
      setIsLoading(true);
      const { data, error } = await supabase
        .from('shops')
        .select('*')
        .eq('owner_id', user!.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setShop(data as Shop);
        setForm({
          name: data.name,
          description: data.description || '',
          country: data.country || 'Bénin',
          city: data.city || '',
          currency: data.currency || 'XOF',
          whatsapp_contact: data.whatsapp_contact || '',
          availability: data.availability || '',
          categories: (data.categories as string[]) || [],
        });

        // Fetch products
        const { data: prods } = await supabase
          .from('supplier_offers')
          .select('id, product_type, status, approved, price_min, price_max, currency, created_at, product_image')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false });
        setProducts(prods || []);
      }
    } catch (err) {
      console.error('Error fetching shop:', err);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const generateSlug = (name: string) =>
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'boutique';

  const handleCreate = async () => {
    if (!form.name.trim()) {
      toast.error('Le nom de la boutique est obligatoire');
      return;
    }
    setIsCreating(true);
    try {
      const slug = generateSlug(form.name) + '-' + Date.now().toString(36);
      const { data, error } = await supabase.from('shops').insert({
        owner_id: user!.id,
        name: form.name,
        slug,
        description: form.description || null,
        country: form.country,
        city: form.city || null,
        currency: form.currency,
        whatsapp_contact: form.whatsapp_contact || null,
        availability: form.availability || null,
        categories: form.categories,
        status: 'pending' as any,
      }).select().single();

      if (error) throw error;
      setShop(data as Shop);
      toast.success('Boutique créée ! Elle sera visible après validation par l\'admin.');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Erreur lors de la création');
    } finally {
      setIsCreating(false);
    }
  };

  const handleSave = async () => {
    if (!shop) return;
    setIsSaving(true);
    try {
      const { error } = await supabase.from('shops').update({
        name: form.name,
        description: form.description || null,
        country: form.country,
        city: form.city || null,
        currency: form.currency,
        whatsapp_contact: form.whatsapp_contact || null,
        availability: form.availability || null,
        categories: form.categories,
      }).eq('id', shop.id);

      if (error) throw error;
      setShop({ ...shop, ...form });
      toast.success('Boutique mise à jour.');
    } catch (err: any) {
      toast.error(err.message || 'Erreur de sauvegarde');
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (type: 'logo' | 'banner', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !shop) return;
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
      toast.error('Format non supporté (JPG, PNG, WEBP uniquement)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image trop lourde (max 5 MB)');
      return;
    }

    setIsUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `${user!.id}/${type}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('shops').upload(path, file);
      if (upErr) throw upErr;

      const { data: { publicUrl } } = supabase.storage.from('shops').getPublicUrl(path);
      const field = type === 'logo' ? 'logo_url' : 'banner_url';
      const { error } = await supabase.from('shops').update({ [field]: publicUrl }).eq('id', shop.id);
      if (error) throw error;

      setShop({ ...shop, [field]: publicUrl });
      toast.success(`${type === 'logo' ? 'Logo' : 'Bannière'} mis à jour`);
    } catch (err: any) {
      toast.error(err.message || 'Erreur d\'upload');
    } finally {
      setIsUploading(false);
    }
  };

  const toggleCategory = (cat: string) => {
    setForm(prev => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter(c => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  if (isLoading) {
    return (
      <AppLayout>
        <LoadingSpinner size="lg" text="Chargement..." className="py-20" />
      </AppLayout>
    );
  }

  if (loadError) {
    return (
      <AppLayout>
        <div className="container py-20 text-center space-y-4">
          <h1 className="text-xl font-bold">Impossible de charger votre boutique</h1>
          <p className="text-muted-foreground">Une erreur est survenue. Réessayez.</p>
          <Button onClick={() => void fetchShop()}>Réessayer</Button>
        </div>
      </AppLayout>
    );
  }

  // ── No shop yet → creation form ──
  if (!shop) {
    return (
      <AppLayout>
        <div className="container py-6 max-w-2xl">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
                <Store className="h-8 w-8 text-accent" />
              </div>
              <CardTitle className="text-2xl">Créer votre boutique</CardTitle>
              <CardDescription>Votre vitrine professionnelle sur TRADELINK</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nom de la boutique *</Label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex: Afrique Premium Export" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Présentez votre activité..." rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Pays</Label>
                  <Select value={form.country} onValueChange={v => setForm({ ...form, country: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Ville</Label>
                  <Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Cotonou" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>WhatsApp</Label>
                <Input value={form.whatsapp_contact} onChange={e => setForm({ ...form, whatsapp_contact: e.target.value })} placeholder="+229 XX XX XX XX" />
              </div>
              <div className="space-y-2">
                <Label>Catégories</Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <Badge key={cat} variant={form.categories.includes(cat) ? 'default' : 'outline'} className="cursor-pointer" onClick={() => toggleCategory(cat)}>
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>
              <Button variant="gold" className="w-full" onClick={handleCreate} disabled={isCreating}>
                {isCreating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Création...</> : 'Créer ma boutique'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  // ── Shop exists → management view ──
  const statusLabel: Record<string, string> = { pending: 'En attente', approved: 'Approuvée', suspended: 'Suspendue', rejected: 'Refusée' };
  const statusVariant: Record<string, string> = { pending: 'warning', approved: 'success', suspended: 'destructive', rejected: 'destructive' };

  return (
    <AppLayout>
      <div className="container py-6 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Store className="h-6 w-6 text-accent" />
            <h1 className="text-2xl font-bold">Ma Boutique</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={statusVariant[shop.status] as any || 'outline'}>
              {statusLabel[shop.status] || shop.status}
            </Badge>
            {shop.status === 'approved' && (
              <Button variant="outline" size="sm" asChild>
                <Link to={`/shops/${shop.slug}`}>
                  <Eye className="h-4 w-4 mr-1" /> Voir
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Banner & Logo */}
        <Card className="mb-6 overflow-hidden">
          <div className="relative h-40 bg-muted">
            {shop.banner_url && <img src={shop.banner_url} alt="Bannière" className="w-full h-full object-cover" />}
            <Button size="sm" variant="secondary" className="absolute bottom-2 right-2" onClick={() => bannerRef.current?.click()} disabled={isUploading}>
              <Upload className="h-3 w-3 mr-1" /> Bannière
            </Button>
            <input ref={bannerRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => handleImageUpload('banner', e)} />
          </div>
          <div className="relative px-6 pb-4">
            <div className="absolute -top-10 left-6 w-20 h-20 rounded-xl border-4 border-card bg-muted overflow-hidden">
              {shop.logo_url ? (
                <img src={shop.logo_url} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><ImageIcon className="h-8 w-8 text-muted-foreground" /></div>
              )}
            </div>
            <Button size="sm" variant="ghost" className="absolute top-2 left-6" onClick={() => logoRef.current?.click()} disabled={isUploading}>
              <Upload className="h-3 w-3 mr-1" /> Logo
            </Button>
            <input ref={logoRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => handleImageUpload('logo', e)} />
            <div className="pt-12">
              <h2 className="text-xl font-bold">{shop.name}</h2>
              <p className="text-sm text-muted-foreground">{shop.city ? `${shop.city}, ` : ''}{shop.country}</p>
            </div>
          </div>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{products.length}</p>
            <p className="text-xs text-muted-foreground">Produits</p>
          </CardContent></Card>
          <Card><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{products.filter(p => p.approved).length}</p>
            <p className="text-xs text-muted-foreground">Publiés</p>
          </CardContent></Card>
          <Card><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{shop.views_count}</p>
            <p className="text-xs text-muted-foreground">Vues</p>
          </CardContent></Card>
        </div>

        {/* Products */}
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Mes Produits</CardTitle>
            <Button size="sm" variant="gold" asChild>
              <Link to="/offers/new"><Plus className="h-4 w-4 mr-1" /> Ajouter</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {products.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Aucun produit. Ajoutez votre premier produit !</p>
            ) : (
              <div className="space-y-3">
                {products.map(p => (
                  <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                    <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                      {p.product_image ? <img src={p.product_image} alt="" className="w-full h-full object-cover" /> : <Package className="w-full h-full p-2 text-muted-foreground" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{p.product_type}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.price_min != null ? `${p.price_min} - ${p.price_max} ${p.currency}` : 'Prix non défini'}
                      </p>
                    </div>
                    <Badge variant={p.approved ? 'default' : 'outline'} className="flex-shrink-0">
                      {p.approved ? 'Publié' : 'En attente'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Modifier la boutique</CardTitle>
            <CardDescription>Vos modifications sont enregistrées immédiatement.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nom *</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Pays</Label>
                <Select value={form.country} onValueChange={v => setForm({ ...form, country: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Ville</Label>
                <Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Devise</Label>
                <Select value={form.currency} onValueChange={v => setForm({ ...form, currency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-60">{CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.symbol} {c.code}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>WhatsApp</Label>
                <Input value={form.whatsapp_contact} onChange={e => setForm({ ...form, whatsapp_contact: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Catégories</Label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <Badge key={cat} variant={form.categories.includes(cat) ? 'default' : 'outline'} className="cursor-pointer" onClick={() => toggleCategory(cat)}>
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
            <Button variant="gold" className="w-full" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sauvegarde...</> : <><Save className="mr-2 h-4 w-4" />Enregistrer</>}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
