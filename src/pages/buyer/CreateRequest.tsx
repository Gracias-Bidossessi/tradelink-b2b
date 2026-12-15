import React, { useState } from 'react';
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
import { Loader2, ArrowLeft } from 'lucide-react';
import { z } from 'zod';

const requestSchema = z.object({
  product_type: z.string().min(2, 'Le titre doit contenir au moins 2 caractères').max(100),
  description: z.string().max(2000).optional(),
  quantity: z.number().min(1, 'La quantité doit être au moins 1'),
  budget: z.number().min(0).optional(),
  country: z.string().min(1, 'Le pays est obligatoire'),
});

const COUNTRIES = [
  'Bénin', 'Ghana', 'Nigeria', 'Sénégal', 'Côte d\'Ivoire', 'Togo', 'Cameroun',
  'Mali', 'Burkina Faso', 'Niger', 'Guinée', 'Congo', 'Kenya', 'Tanzanie',
  'Afrique du Sud', 'Maroc', 'Tunisie', 'Égypte', 'France', 'Chine', 'Inde', 'Autres',
];

export default function CreateRequest() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    product_type: '',
    description: '',
    quantity: '',
    budget: '',
    country: 'Bénin',
  });

  const handleSubmit = async () => {
    setErrors({});
    const parsed = requestSchema.safeParse({
      ...form,
      quantity: Number(form.quantity) || 0,
      budget: form.budget ? Number(form.budget) : undefined,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.errors.forEach((e) => {
        fieldErrors[e.path[0] as string] = e.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('buyer_requests').insert({
        user_id: user!.id,
        product_type: form.product_type,
        description: form.description || null,
        quantity: Number(form.quantity),
        budget: form.budget ? Number(form.budget) : null,
        country: form.country,
      });

      if (error) throw error;

      toast.success('Demande publiée avec succès !');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error creating request:', error);
      toast.error(error.message || 'Erreur lors de la création de la demande');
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
            <CardTitle>Publier une demande d'achat</CardTitle>
            <CardDescription>Décrivez ce que vous recherchez pour recevoir des offres de fournisseurs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="product_type">Produit recherché *</Label>
              <Input
                id="product_type"
                value={form.product_type}
                onChange={(e) => setForm({ ...form, product_type: e.target.value })}
                placeholder="Ex: Panneaux solaires 300W"
                maxLength={100}
              />
              {errors.product_type && <p className="text-sm text-destructive">{errors.product_type}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (optionnel)</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Précisez vos besoins..."
                rows={3}
                maxLength={2000}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantité *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  placeholder="200"
                />
                {errors.quantity && <p className="text-sm text-destructive">{errors.quantity}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget ($)</Label>
                <Input
                  id="budget"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  placeholder="5000"
                />
              </div>
            </div>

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

            <Button onClick={handleSubmit} disabled={isSubmitting} variant="gold" className="w-full" size="lg">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Publication en cours...
                </>
              ) : (
                'Publier la demande'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
