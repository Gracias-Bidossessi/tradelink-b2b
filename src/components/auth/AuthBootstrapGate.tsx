import React from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface AuthBootstrapGateProps {
  children: React.ReactNode;
}

export function AuthBootstrapGate({ children }: AuthBootstrapGateProps) {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <div className="w-16 h-16 rounded-2xl hero-gradient flex items-center justify-center shadow-gold">
          <span className="text-2xl font-bold text-white">T</span>
        </div>
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
        <p className="text-sm text-muted-foreground">Validation sécurisée de votre session…</p>
      </div>
    );
  }

  return <>{children}</>;
}