import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Plus, X, ImageIcon, Video } from 'lucide-react';
import { z } from 'zod';
import { CURRENCIES } from '@/lib/currencies';

const offerSchema = z.object({
  product_type: z.string().min(2, 'Le titre doit contenir au moins 2 caractères').max(100),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères').max(2000),
  capacity: z.number().min(1, 'La capacité doit être au moins 1'),
  price_min: z.number().min(0).optional(),
  price_max: z.number().min(0).optional(),
  country: z.string().min(1, 'Le pays est obligatoire'),
  video_url: z.string().url('URL invalide').optional().or(z.literal('')),
});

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

export default function CreateOffer() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [shopId, setShopId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    product_type: '',
    description: '',
    capacity: '',
    price_min: '',
    price_max: '',
    country: 'Bénin',
    video_url: '',
    currency: 'USD',
  });

  useEffect(() => {
    if (!user) return;
    let active = true;
    supabase
      .from('shops')
      .select('id')
      .eq('owner_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setShopId(data?.id ?? null);
      });
    return () => { active = false; };
  }, [user]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingCount(files.length);

    const results = await Promise.all(
      files.map(async (file) => {
        if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
          toast.error(`${file.name} : format non supporté (JPG, PNG, WEBP uniquement)`);
          return null;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} dépasse 5 MB`);
          return null;
        }
        try {
          const ext = file.name.split('.').pop();
          const path = `${user!.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
          const { error } = await supabase.storage.from('products').upload(path, file);
          if (error) throw error;
          const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(path);
          return publicUrl;
        } catch {
          toast.error(`Échec de l'upload de ${file.name}`);
          return null;
        }
      })
    );

    const successful = results.filter((u): u is string => u !== null);
    if (successful.length > 0) setImages((prev) => [...prev, ...successful]);
    setUploadingCount(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const validateVideoUrl = (url: string): boolean => {
    if (!url) return true;
    try {
      const u = new URL(url);
      return ['youtube.com', 'www.youtube.com', 'youtu.be', 'vimeo.com', 'www.vimeo.com', 'dailymotion.com'].some(
        (d) => u.hostname.includes(d)
      );
    } catch {
      return false;
    }
  };

  const handleSubmit = async () => {
    setErrors({});
    const parsed = offerSchema.safeParse({
      ...form,
      capacity: Number(form.capacity) || 0,
      price_min: form.price_min ? Number(form.price_min) : undefined,
      price_max: form.price_max ? Number(form.price_max) : undefined,
      video_url: form.video_url || undefined,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.errors.forEach((e) => {
        fieldErrors[e.path[0] as string] = e.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (
      parsed.data.price_min !== undefined &&
      parsed.data.price_max !== undefined &&
      parsed.data.price_min > parsed.data.price_max
    ) {
      setErrors({ price_min: 'Le prix minimum doit être inférieur ou égal au prix maximum.' });
      return;
    }

    if (form.video_url && !validateVideoUrl(form.video_url)) {
      setErrors({ video_url: 'Lien vidéo invalide. Utilisez YouTube ou Vimeo.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('supplier_offers').insert({
        user_id: user!.id,
        product_type: form.product_type,
        description: form.description,
        capacity: Number(form.capacity),
        price_min: form.price_min ? Number(form.price_min) : null,
        price_max: form.price_max ? Number(form.price_max) : null,
        country: form.country,
        product_image: images[0] || null,
        product_images: images,
        video_url: form.video_url || null,
        currency: form.currency,
        shop_id: shopId,
        status: 'inactive' as const,
        approved: false,
      });

      if (error) throw error;

      toast.success('Produit soumis avec succès ! Il sera visible après validation par l\'administrateur.');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error creating offer:', error);
      toast.error(error.message || 'Erreur lors de la création du produit');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="container py-6 max-w-2xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 -ml-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Ajouter un produit / service</CardTitle>
            <CardDescription>
              Votre produit sera soumis à validation par l'administrateur avant publication.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="product_type">Titre du produit *</Label>
              <Input
                id="product_type"
                value={form.product_type}
                onChange={(e) => setForm({ ...form, product_type: e.target.value })}
                placeholder="Ex: Noix de cajou bio premium"
                maxLength={100}
              />
              {errors.product_type && <p className="text-sm text-destructive">{errors.product_type}</p>}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description détaillée *</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Décrivez votre produit en détail..."
                rows={4}
                maxLength={2000}
              />
              <p className="text-xs text-muted-foreground">{form.description.length}/2000</p>
              {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </div>

            {/* Price & Currency */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacité *</Label>
                <Input
                  id="capacity"
                  type="number"
                  min="1"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  placeholder="500"
                />
                {errors.capacity && <p className="text-sm text-destructive">{errors.capacity}</p>}
              </div>
              <div className="space-y-2">
                <Label>Devise</Label>
                <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-60">
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.symbol} {c.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price_min">Prix min</Label>
                <Input
                  id="price_min"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price_min}
                  onChange={(e) => setForm({ ...form, price_min: e.target.value })}
                  placeholder="10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price_max">Prix max</Label>
                <Input
                  id="price_max"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price_max}
                  onChange={(e) => setForm({ ...form, price_max: e.target.value })}
                  placeholder="50"
                />
              </div>
            </div>

            {/* Country */}
            <div className="space-y-2">
              <Label>Pays *</Label>
              <Select value={form.country} onValueChange={(v) => setForm({ ...form, country: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.country && <p className="text-sm text-destructive">{errors.country}</p>}
            </div>

            {/* Images */}
            <div className="space-y-2">
              <Label>Images du produit</Label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {images.map((img, i) => (
                  <div key={img} className="relative aspect-square rounded-lg overflow-hidden border bg-muted group">
                    <img src={img} alt={`Produit ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                    {i === 0 && (
                      <span className="absolute top-1 left-1 bg-accent text-accent-foreground text-[10px] px-1.5 py-0.5 rounded font-medium">
                        Principal
                      </span>
                    )}
                    <button
                      onClick={() => removeImage(i)}
                      aria-label={`Supprimer l'image ${i + 1}`}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {Array.from({ length: uploadingCount }).map((_, i) => (
                  <div key={`u-${i}`} className="aspect-square rounded-lg border-2 border-dashed border-accent flex items-center justify-center bg-accent/5">
                    <Loader2 className="h-5 w-5 text-accent animate-spin" />
                  </div>
                ))}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-lg border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center gap-1 hover:border-accent hover:bg-accent/5 transition-colors"
                >
                  <Plus className="h-5 w-5 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">Ajouter</span>
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
              <p className="text-xs text-muted-foreground">
                {images.length} image{images.length === 1 ? '' : 's'} • JPG, PNG, WEBP • Max 5 MB par image • Nombre illimité
              </p>
            </div>

            {/* Video URL */}
            <div className="space-y-2">
              <Label htmlFor="video_url" className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                Lien vidéo (optionnel)
              </Label>
              <Input
                id="video_url"
                value={form.video_url}
                onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                placeholder="https://youtube.com/watch?v=..."
              />
              {errors.video_url && <p className="text-sm text-destructive">{errors.video_url}</p>}
              <p className="text-xs text-muted-foreground">YouTube ou Vimeo uniquement</p>
            </div>

            {/* Submit */}
            <Button onClick={handleSubmit} disabled={isSubmitting} variant="gold" className="w-full" size="lg">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Soumission en cours...
                </>
              ) : (
                'Soumettre pour validation'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
