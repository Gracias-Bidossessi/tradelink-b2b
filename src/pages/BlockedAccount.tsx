import React from 'react';
import { Ban, LogOut, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function BlockedAccount() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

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

        <Card className="border-destructive/20">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
              <Ban className="h-8 w-8 text-destructive" />
            </div>
            <CardTitle className="text-xl text-destructive">Compte suspendu</CardTitle>
            <CardDescription className="text-base leading-relaxed mt-2">
              Le compte associé à <span className="font-medium text-foreground">{profile?.email}</span> a été suspendu.
              Contactez le support pour plus d'informations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" asChild className="w-full">
              <Link to="/help">
                <HelpCircle className="h-4 w-4 mr-2" />
                Contacter le support
              </Link>
            </Button>
            <Button variant="ghost" onClick={handleSignOut} className="w-full text-muted-foreground">
              <LogOut className="h-4 w-4 mr-2" />
              Se déconnecter
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
