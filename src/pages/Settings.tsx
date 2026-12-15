import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2, Moon, Sun, Monitor, Globe, Lock, Palette, Info, ChevronRight, ArrowLeft, MapPin, Shield, MessageSquare, CheckCircle, Users } from 'lucide-react';

export default function Settings() {
  const { theme, language, setTheme, setLanguage, t } = useTheme();
  const { profile } = useAuth();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (!passwordForm.currentPassword) {
      toast.error('Saisissez votre mot de passe actuel');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);
    try {
      if (!profile?.email) throw new Error('Profil indisponible');

      // Revérifie le mot de passe actuel avant d'en choisir un nouveau.
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: profile.email,
        password: passwordForm.currentPassword,
      });
      if (reauthError) throw new Error('Mot de passe actuel incorrect');

      const { error } = await supabase.auth.updateUser({
        password: passwordForm.newPassword,
      });

      if (error) throw error;

      toast.success('Password updated successfully');
      setIsChangingPassword(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to update password');
    } finally {
      setIsLoading(false);
    }
  };

  if (showAbout) {
    return (
      <AppLayout>
        <div className="container py-6 max-w-2xl">
          <Button
            variant="ghost"
            onClick={() => setShowAbout(false)}
            className="mb-4 -ml-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('common.back')}
          </Button>

          <div className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-4">
                <Info className="h-8 w-8 text-accent" />
              </div>
              <h1 className="text-2xl font-bold">À propos de TRADELINK</h1>
            </div>

            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notre Mission</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  TRADELINK est une plateforme digitale B2B qui connecte les acheteurs et les fournisseurs vérifiés de tous types de produits à travers l'Afrique et à l'international.
                </p>
                
                <div className="space-y-3 pt-2">
                  <h4 className="font-medium">Elle permet :</h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <Users className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">La mise en relation sécurisée entre acheteurs et fournisseurs</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">La vérification des fournisseurs par l'administrateur</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MessageSquare className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">La messagerie interne sécurisée</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">La géolocalisation des fournisseurs</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Shield className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">La transparence commerciale internationale</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Founder */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Fondateur</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
                    <span className="text-2xl font-bold text-accent">LG</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">LOKO Bidossessi Gracias</h3>
                    <p className="text-sm text-muted-foreground">Né au Bénin</p>
                    <p className="text-sm text-muted-foreground">Profession : Négociant / Trader</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vision */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notre Vision</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed italic">
                  "Construire une infrastructure digitale de confiance pour le commerce africain."
                </p>
              </CardContent>
            </Card>

            {/* Trust Message */}
            <Card className="border-accent/20 bg-accent/5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-5 w-5 text-accent" />
                  Engagement de Confiance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Toutes les transactions sont encadrées par un système de vérification, de suivi et de sécurité afin de garantir la fiabilité des échanges.
                </p>
              </CardContent>
            </Card>

            {/* Version Info */}
            <div className="text-center text-sm text-muted-foreground pt-4">
              <p>TRADELINK v1.0</p>
              <p>© {new Date().getFullYear()} Tous droits réservés</p>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container py-6 max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">{t('settings.title')}</h1>

        {/* Theme Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              {t('settings.theme')}
            </CardTitle>
            <CardDescription>Choose your preferred appearance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => setTheme('light')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  theme === 'light' ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50'
                }`}
              >
                <Sun className="h-6 w-6" />
                <span className="text-sm font-medium">{t('settings.light')}</span>
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  theme === 'dark' ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50'
                }`}
              >
                <Moon className="h-6 w-6" />
                <span className="text-sm font-medium">{t('settings.dark')}</span>
              </button>
              <button
                onClick={() => setTheme('system')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  theme === 'system' ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50'
                }`}
              >
                <Monitor className="h-6 w-6" />
                <span className="text-sm font-medium">{t('settings.system')}</span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Language Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              {t('settings.language')}
            </CardTitle>
            <CardDescription>Select your preferred language</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={language} onValueChange={(value) => setLanguage(value as 'en' | 'fr')}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fr">
                  <span className="flex items-center gap-2">
                    🇫🇷 Français
                  </span>
                </SelectItem>
                <SelectItem value="en">
                  <span className="flex items-center gap-2">
                    🇬🇧 English
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Password Change */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              {t('settings.changePassword')}
            </CardTitle>
            <CardDescription>Update your account password</CardDescription>
          </CardHeader>
          <CardContent>
            {!isChangingPassword ? (
              <Button variant="outline" onClick={() => setIsChangingPassword(true)}>
                {t('settings.changePassword')}
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    placeholder="Votre mot de passe actuel"
                    autoComplete="current-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="Enter new password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="Confirm new password"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handlePasswordChange} disabled={isLoading} variant="gold">
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      'Update Password'
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsChangingPassword(false);
                      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    }}
                  >
                    {t('common.cancel')}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Communauté & Informations */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Communauté & Informations
            </CardTitle>
            <CardDescription>Restez informé des dernières opportunités</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="success" className="w-full gap-2" asChild>
              <a href="https://whatsapp.com/channel/0029VbCiKI4Fsn0YiktXWF0s" target="_blank" rel="noopener noreferrer">
                <MessageSquare className="h-4 w-4" />
                Rejoindre la chaîne WhatsApp officielle
              </a>
            </Button>
          </CardContent>
        </Card>

        {/* About TRADELINK */}
        <Card className="mb-6 cursor-pointer hover:border-accent/50 transition-colors" onClick={() => setShowAbout(true)}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                <CardTitle>À propos de TRADELINK</CardTitle>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </div>
            <CardDescription>En savoir plus sur la plateforme et son fondateur</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </AppLayout>
  );
}
