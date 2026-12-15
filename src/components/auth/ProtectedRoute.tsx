import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

type AllowedRole = 'admin' | 'buyer' | 'supplier' | 'any';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: AllowedRole[];
  requireVerified?: boolean;
  requireApproved?: boolean;
  allowPending?: boolean;
}

export function ProtectedRoute({
  children,
  allowedRoles = ['any'],
  requireVerified = false,
  requireApproved = true,
  allowPending = false,
}: ProtectedRouteProps) {
  const {
    user,
    isLoading,
    isAdmin,
    isBuyer,
    isSupplier,
    isVerifiedSupplier,
    isPending,
    isBlocked,
  } = useAuth();
  const location = useLocation();

  // Always show a branded loader — never a blank white screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <div className="w-16 h-16 rounded-2xl hero-gradient flex items-center justify-center shadow-gold">
          <span className="text-2xl font-bold text-white">T</span>
        </div>
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
        <p className="text-sm text-muted-foreground">Chargement…</p>
      </div>
    );
  }

  // Not authenticated → go to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Blocked → dedicated page
  if (isBlocked) {
    return <Navigate to="/blocked" replace />;
  }

  // Pending → dedicated page (only when requireApproved and not allowPending)
  if (requireApproved && isPending && !allowPending) {
    return <Navigate to="/pending" replace />;
  }

  // Role check
  if (!allowedRoles.includes('any')) {
    const hasRole =
      (allowedRoles.includes('admin') && isAdmin) ||
      (allowedRoles.includes('buyer') && isBuyer) ||
      (allowedRoles.includes('supplier') && isSupplier);

    if (!hasRole) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // Supplier verification check
  if (requireVerified && isSupplier && !isVerifiedSupplier) {
    return <Navigate to="/pending" replace />;
  }

  return <>{children}</>;
}
