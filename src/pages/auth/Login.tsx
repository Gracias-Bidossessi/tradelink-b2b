import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthShell } from '@/components/auth/AuthShell';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, user, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && user) {
      navigate('/auth-resolver', { replace: true });
    }
  }, [isAuthLoading, navigate, user]);

  const handleForgotPassword = async () => {
    if (!email) {
      toast.info("Saisissez d'abord votre adresse e-mail.");
      return;
    }
    setIsResetting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}login`,
      });
      if (error) throw error;
      toast.success('E-mail de réinitialisation envoyé. Vérifiez votre boîte mail.');
    } catch (error: any) {
      toast.error(error?.message || "Impossible d'envoyer l'e-mail de réinitialisation.");
    } finally {
      setIsResetting(false);
    }
  };

  // Always redirect through auth-resolver after login to avoid white screens
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await signIn(email, password);

      if (error) {
        if (error.message?.includes('Invalid login credentials')) {
          toast.error('E-mail ou mot de passe incorrect');
        } else if (error.message?.includes('Email not confirmed')) {
          toast.error('Veuillez confirmer votre e-mail avant de vous connecter');
        } else if (error.message?.includes('connection') || error.message?.includes('fetch')) {
          toast.error('Erreur de connexion. Vérifiez votre connexion internet.');
        } else {
          toast.error(error.message || 'Échec de la connexion');
        }
      } else {
        navigate('/auth-resolver', { replace: true });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error("Une erreur inattendue s'est produite. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="w-full max-w-md">
        <div className="mb-8 lg:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-primary">
            <span className="font-heading text-[24px] leading-none text-[hsl(var(--accent-soft))]">T</span>
          </div>
        </div>

        <p className="eyebrow text-accent">Accès membre</p>
        <h1 className="mt-3 font-heading text-4xl leading-[1.05] text-primary">Bienvenue</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Connectez-vous à votre compte TRADELINK.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Adresse e-mail
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="vous@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting || isAuthLoading}
              autoComplete="email"
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Mot de passe
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isSubmitting || isAuthLoading}
                className="h-12 pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={isResetting}
              className="text-xs font-medium text-accent underline-offset-4 hover:underline"
            >
              Mot de passe oublié ?
            </button>
          </div>

          <Button type="submit" className="w-full" size="lg" variant="gold" disabled={isSubmitting || isAuthLoading}>
            {isSubmitting || isAuthLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connexion en cours…
              </>
            ) : (
              'Se connecter'
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
              S'inscrire
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
