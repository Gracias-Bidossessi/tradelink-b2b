import React, { useEffect, useState } from 'react';
import { Clock, LogOut, Mail, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function PendingApproval() {
  const { profile, signOut, refreshProfile, isApproved, isSupplier, isVerifiedSupplier } = useAuth();
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(false);

  // Dès que le statut a changé (approbation / vérification), on redirige.
  useEffect(() => {
    if (isApproved && (!isSupplier || isVerifiedSupplier)) {
      navigate('/dashboard', { replace: true });
    }
  }, [isApproved, isSupplier, isVerifiedSupplier, navigate]);

  const handleRefresh = async () => {
    setIsChecking(true);
    try {
      await refreshProfile();
    } finally {
      setIsChecking(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6 text-center">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl hero-gradient flex items-center justify-center shadow-gold">
            <span className="text-2xl font-bold text-white">T</span>
          </div>
        </div>

        <Card className="border-warning/20">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center mb-4">
              <Clock className="h-8 w-8 text-warning" />
            </div>
            <CardTitle className="text-xl">En attente d'approbation</CardTitle>
            <CardDescription className="text-base leading-relaxed mt-2">
              Votre compte <span className="font-medium text-foreground">{profile?.email}</span> a été créé avec succès.
              Notre équipe va vérifier votre profil et vous approuver sous peu.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted rounded-lg p-4 text-left space-y-2">
              <p className="text-sm font-medium">Ce qu'il se passe ensuite :</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>✅ Votre compte a été créé</li>
                <li>⏳ L'administrateur examine votre profil</li>
                <li>📧 Vous recevrez une notification une fois approuvé</li>
                <li>🚀 Vous aurez alors accès à toutes les fonctionnalités</li>
              </ul>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary border border-border rounded-lg p-3">
              <Mail className="h-4 w-4 text-accent flex-shrink-0" />
              <span>Revenez vérifier votre statut ici : il se met à jour dès l'approbation.</span>
            </div>

            <Button variant="gold" onClick={handleRefresh} disabled={isChecking} className="w-full">
              {isChecking ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Vérifier mon statut
            </Button>

            <Button variant="outline" onClick={handleSignOut} className="w-full">
              <LogOut className="h-4 w-4 mr-2" />
              Se déconnecter
            </Button>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground">
          Des questions ? Contactez-nous à <a href="mailto:support@tradelink.africa" className="text-accent hover:underline">support@tradelink.africa</a>
        </p>
      </div>
    </div>
  );
}
