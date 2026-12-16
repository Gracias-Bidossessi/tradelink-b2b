import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AuthShell } from '@/components/auth/AuthShell';
import { Loader2, Eye, EyeOff, ShoppingBag, Package } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const countries = [
  'Bénin', 'Nigeria', 'Ghana', 'Togo', "Côte d'Ivoire", 'Sénégal',
  'Cameroun', 'Kenya', 'Afrique du Sud', 'Maroc', 'Égypte',
  'Mali', 'Burkina Faso', 'Niger', 'France', 'Belgique', 'Autre'
];

type RoleType = 'buyer' | 'supplier';

export default function Register() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<RoleType | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Bénin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp, user, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthLoading && user) {
      navigate('/auth-resolver', { replace: true });
    }
  }, [isAuthLoading, navigate, user]);

  const handleRoleSelect = (selectedRole: RoleType) => {
    setRole(selectedRole);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    if (password.length < 8) {
      toast.error('Le mot de passe doit comporter au moins 8 caractères');
      return;
    }

    if (!role) {
      toast.error('Veuillez sélectionner un rôle');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error, requiresEmailConfirmation } = await signUp(email, password, fullName, role, phone, country);

      if (error) {
        toast.error(error.message || 'Échec de la création du compte');
      } else if (requiresEmailConfirmation) {
        toast.success('Compte créé. Confirmez votre e-mail puis reconnectez-vous.');
        navigate('/login', { replace: true });
      } else {
        toast.success('Compte créé ! En attente d\'approbation de l\'administrateur.');
        navigate('/auth-resolver', { replace: true });
      }
    } catch (error) {
      toast.error('Une erreur inattendue s\'est produite');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="w-full max-w-lg">
        <Card className="w-full border-0 bg-transparent shadow-none">
          <CardHeader className="space-y-0 px-0 pt-0 text-left">
            <p className="eyebrow text-accent">Rejoindre TRADELINK</p>
            <CardTitle className="mt-3 font-heading text-4xl leading-[1.05] text-primary">Créer un compte</CardTitle>
            <CardDescription className="mt-2 text-sm text-muted-foreground">
              {step === 1
                ? 'Choisissez votre type de compte pour commencer'
                : `Inscription en tant que ${role === 'buyer' ? 'Acheteur' : 'Fournisseur'}`}
            </CardDescription>
          </CardHeader>

          {step === 1 ? (
            <CardContent className="space-y-4 px-0">
              <button
                onClick={() => handleRoleSelect('buyer')}
                className={cn(
                  'flex w-full items-start gap-4 rounded-2xl border-2 border-border/80 p-5 text-left transition-all hover:border-accent/60 hover:bg-secondary/30',
                  role === 'buyer' && 'border-accent bg-accent/5'
                )}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <ShoppingBag className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Je suis Acheteur</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Je cherche à sourcer des produits auprès de fournisseurs vérifiés à travers le monde
                  </p>
                </div>
              </button>

              <button
                onClick={() => handleRoleSelect('supplier')}
                className={cn(
                  'flex w-full items-start gap-4 rounded-2xl border-2 border-border/80 p-5 text-left transition-all hover:border-accent/60 hover:bg-secondary/30',
                  role === 'supplier' && 'border-accent bg-accent/5'
                )}
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Package className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Je suis Fournisseur</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Je souhaite vendre mes produits et services à des acheteurs vérifiés
                  </p>
                </div>
              </button>

              <p className="text-sm text-muted-foreground text-center pt-4">
                Vous avez déjà un compte ?{' '}
                <Link to="/login" className="text-accent font-medium hover:underline">
                  Se connecter
                </Link>
              </p>
            </CardContent>
          ) : (
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4 px-0">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nom complet</Label>
                  <Input
                    id="fullName"
                    placeholder="Jean Dupont"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                      disabled={isSubmitting || isAuthLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Adresse e-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                      disabled={isSubmitting || isAuthLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Numéro de téléphone (Optionnel)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+229 XX XX XX XX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                      disabled={isSubmitting || isAuthLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">Pays</Label>
                  <Select value={country} onValueChange={setCountry} disabled={isSubmitting || isAuthLoading}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un pays" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Mot de passe</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                        disabled={isSubmitting || isAuthLoading}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                      disabled={isSubmitting || isAuthLoading}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4 px-0">
                <Button type="submit" className="w-full" variant="gold" disabled={isSubmitting || isAuthLoading}>
                  {isSubmitting || isAuthLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Création en cours...
                    </>
                  ) : (
                    'Créer mon compte'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setStep(1)}
                  disabled={isSubmitting || isAuthLoading}
                >
                  ← Retour au choix du rôle
                </Button>
              </CardFooter>
            </form>
          )}
        </Card>
      </div>
    </AuthShell>
  );
}
