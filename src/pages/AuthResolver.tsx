import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const RESOLVER_TIMEOUT_MS = 15000;

/**
 * AuthResolver — shown immediately after login/signup.
 * Fetches full profile, validates role & status, then redirects safely.
 * Has a hard 5s timeout — will NEVER stay stuck on a loader.
 */
export default function AuthResolver() {
  const { user, profile, userRole, isLoading, isAdmin, isBuyer, isSupplier,
    isVerifiedSupplier, isApproved, isPending, isBlocked, signOut } = useAuth();
  const navigate = useNavigate();
  const timedOutRef = useRef(false);
  const resolvedRef = useRef(false);

  // Hard timeout — if nothing resolves in 5s, force to login
  useEffect(() => {
    const id = setTimeout(() => {
      if (!timedOutRef.current) {
        timedOutRef.current = true;
        console.warn('AuthResolver timeout — redirecting to login');
        signOut().then(() => navigate('/login', { replace: true }));
      }
    }, RESOLVER_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, [navigate, signOut]);

  useEffect(() => {
    if (isLoading || timedOutRef.current || resolvedRef.current) return;

    const redirectTo = (path: string) => {
      if (resolvedRef.current) return;
      resolvedRef.current = true;
      navigate(path, { replace: true });
    };

    if (!user || !profile) {
      resolvedRef.current = true;
      void signOut().finally(() => navigate('/login', { replace: true }));
      return;
    }

    if (isBlocked) {
      redirectTo('/blocked');
      return;
    }

    if (isAdmin) {
      redirectTo('/admin');
      return;
    }

    if (isPending) {
      redirectTo('/pending');
      return;
    }

    if (isSupplier) {
      redirectTo(isVerifiedSupplier ? '/dashboard' : '/pending');
      return;
    }

    if (isBuyer && isApproved) {
      redirectTo('/dashboard');
      return;
    }

    if (userRole) {
      redirectTo('/dashboard');
      return;
    }

    resolvedRef.current = true;
    void signOut().finally(() => navigate('/login', { replace: true }));
  }, [isAdmin, isApproved, isBlocked, isBuyer, isLoading, isPending, isSupplier, isVerifiedSupplier, navigate, profile, signOut, user, userRole]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-4 border-accent/20 flex items-center justify-center">
          <div className="w-14 h-14 rounded-full hero-gradient flex items-center justify-center shadow-gold">
            <span className="text-2xl font-bold text-white">T</span>
          </div>
        </div>
        <Loader2 className="absolute -bottom-1 -right-1 h-6 w-6 text-accent animate-spin" />
      </div>
      <div className="text-center space-y-1">
        <p className="font-semibold text-foreground">Connexion en cours…</p>
        <p className="text-sm text-muted-foreground">Chargement de votre profil</p>
      </div>
    </div>
  );
}
