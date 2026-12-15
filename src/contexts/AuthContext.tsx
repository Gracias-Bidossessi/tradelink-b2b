import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

type AppRole = 'admin' | 'buyer' | 'supplier';
type UserStatus = 'pending' | 'approved' | 'blocked';

interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  status: UserStatus;
  profile_image: string | null;
  created_at: string;
  updated_at: string;
}

interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  verified: boolean;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  userRole: UserRole | null;
  isLoading: boolean;
  authError: string | null;
  isAdmin: boolean;
  isBuyer: boolean;
  isSupplier: boolean;
  isVerifiedSupplier: boolean;
  isApproved: boolean;
  isPending: boolean;
  isBlocked: boolean;
  signUp: (email: string, password: string, fullName: string, role: AppRole, phone?: string, country?: string) => Promise<{ error: Error | null; requiresEmailConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TIMEOUT_MS = 15000;
const SESSION_EXPIRED_MESSAGE = 'Session expirée, veuillez vous reconnecter.';

/** Completely wipe local auth state so no stale token can block the app */
function purgeLocalAuth() {
  try {
    for (const storage of [localStorage, sessionStorage]) {
      const keys = Object.keys(storage);
      for (const key of keys) {
        if (key.startsWith('sb-') || key.includes('supabase')) {
          storage.removeItem(key);
        }
      }
    }
  } catch {
    // Storage might be unavailable — ignore
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const initializedRef = useRef(false);
  const activeRequestRef = useRef(0);
  const sawInitialSessionRef = useRef(false);
  const loadedUserIdRef = useRef<string | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const resetState = useCallback(() => {
    setUser(null);
    setSession(null);
    setProfile(null);
    setUserRole(null);
  }, []);

  const fetchUserData = useCallback(async (userId: string): Promise<boolean> => {
    try {
      const [profileRes, roleRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('user_roles').select('*').eq('user_id', userId).maybeSingle(),
      ]);

      if (profileRes.error || !profileRes.data) {
        console.error('Error fetching profile:', profileRes.error);
        return false;
      }
      setProfile(profileRes.data as Profile);

      if (roleRes.error) {
        console.error('Error fetching role:', roleRes.error);
      } else {
        setUserRole(roleRes.data as UserRole | null);
      }
      return true;
    } catch (error) {
      console.error('Error in fetchUserData:', error);
      return false;
    }
  }, []);

  const completeSignOut = useCallback((message: string | null = null) => {
    activeRequestRef.current += 1;
    loadedUserIdRef.current = null;
    purgeLocalAuth();
    resetState();
    setIsLoading(false);
    setAuthError(message);
  }, [resetState]);

  /** Force a clean logout — clears tokens, state, everything */
  const forceLogout = useCallback(async (silent = true) => {
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch {
      // ignore errors — we purge manually below
    }
    completeSignOut(silent ? null : SESSION_EXPIRED_MESSAGE);
  }, [completeSignOut]);

  const resolveSession = useCallback(async (nextSession: Session | null) => {
    const requestId = activeRequestRef.current + 1;
    activeRequestRef.current = requestId;

    if (!nextSession?.user) {
      loadedUserIdRef.current = null;
      resetState();
      setIsLoading(false);
      return;
    }

    // Un rafraîchissement de session en arrière-plan ne doit pas remplacer
    // toute l'application par l'écran de chargement.
    const alreadyLoaded = loadedUserIdRef.current === nextSession.user.id;
    if (!alreadyLoaded) setIsLoading(true);

    setSession(nextSession);
    setUser(nextSession.user);

    const timeoutId = window.setTimeout(() => {
      if (activeRequestRef.current !== requestId) return;
      console.warn('Auth resolution timeout — forcing logout');
      void forceLogout(false);
    }, AUTH_TIMEOUT_MS);

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (activeRequestRef.current !== requestId) return;

      if (userError || !userData.user || userData.user.id !== nextSession.user.id) {
        console.warn('Invalid restored session — forcing logout');
        await forceLogout(false);
        return;
      }

      const success = await fetchUserData(nextSession.user.id);

      if (activeRequestRef.current !== requestId) return;

      if (!success) {
        await forceLogout(false);
        return;
      }

      setAuthError(null);
      loadedUserIdRef.current = nextSession.user.id;
      setIsLoading(false);
    } catch (error) {
      console.error('Error resolving session:', error);
      if (activeRequestRef.current !== requestId) return;
      await forceLogout(false);
    } finally {
      clearTimeout(timeoutId);
    }
  }, [fetchUserData, forceLogout, resetState]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (event === 'INITIAL_SESSION') {
          sawInitialSessionRef.current = true;
        }

        if (event === 'SIGNED_OUT') {
          completeSignOut();
          return;
        }

        if (event === 'TOKEN_REFRESHED') {
          // Rafraîchissement silencieux : inutile de réafficher le loader global.
          return;
        }

        if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'USER_UPDATED') {
          // Supabase recommande de ne pas appeler d'autres méthodes auth dans le
          // callback onAuthStateChange : on diffère pour éviter tout deadlock.
          window.setTimeout(() => {
            void resolveSession(newSession);
          }, 0);
          return;
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session: restoredSession }, error }) => {
      if (sawInitialSessionRef.current) return;

      if (error) {
        console.warn('getSession error, purging:', error.message);
        void forceLogout(false);
        return;
      }

      void resolveSession(restoredSession);
    }).catch((error) => {
      if (sawInitialSessionRef.current) return;
      console.error('Unexpected getSession error:', error);
      void forceLogout(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [completeSignOut, forceLogout, resolveSession]);

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    role: AppRole,
    phone?: string,
    country?: string
  ) => {
    // Le rôle choisi est transmis au trigger serveur via les métadonnées auth.
    // Le trigger n'accepte que 'supplier' ; tout le reste retombe sur 'buyer'
    // (un choix 'admin' ne peut donc jamais aboutir).
    const requestedRole = role === 'supplier' ? 'supplier' : 'buyer';

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
          data: {
            full_name: fullName,
            phone: phone || null,
            country: country || 'Bénin',
            requested_role: requestedRole,
          },
        },
      });

      if (error) return { error, requiresEmailConfirmation: false };

      // Le profil (nom, téléphone, pays) et le rôle demandé sont créés par le
      // trigger handle_new_user côté serveur. Aucun update client n'est fait :
      // il échouait de toute façon tant que l'e-mail n'est pas confirmé.

      return { error: null, requiresEmailConfirmation: !data.session };
    } catch (error) {
      return { error: error as Error, requiresEmailConfirmation: false };
    }
  };

  const signIn = async (email: string, password: string) => {
    setAuthError(null);

    const attemptSignIn = async (retryCount = 0): Promise<{ error: Error | null }> => {
      const maxRetries = 3;
      try {
        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
          if ((error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) && retryCount < maxRetries) {
            await new Promise(r => setTimeout(r, 1000 * (retryCount + 1)));
            return attemptSignIn(retryCount + 1);
          }
          setAuthError(error.message);
          return { error };
        }

        return { error: null };
      } catch (error) {
        const err = error as Error;
        if (err.message?.includes('Failed to fetch') && retryCount < maxRetries) {
          await new Promise(r => setTimeout(r, 1000 * (retryCount + 1)));
          return attemptSignIn(retryCount + 1);
        }
        const msg = 'Unable to connect to authentication service. Please try again.';
        setAuthError(msg);
        return { error: new Error(msg) };
      }
    };

    return attemptSignIn();
  };

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch {
      // ignore
    }
    completeSignOut();
  }, [completeSignOut]);

  const refreshProfile = useCallback(async () => {
    if (user) {
      const success = await fetchUserData(user.id);
      if (!success) {
        await forceLogout(false);
      }
    }
  }, [user, fetchUserData, forceLogout]);

  const isAdmin = userRole?.role === 'admin';
  const isBuyer = userRole?.role === 'buyer';
  const isSupplier = userRole?.role === 'supplier';
  const isVerifiedSupplier = isSupplier && userRole?.verified === true;
  const isApproved = profile?.status === 'approved';
  const isPending = profile?.status === 'pending';
  const isBlocked = profile?.status === 'blocked';

  const value: AuthContextType = {
    user, session, profile, userRole, isLoading, authError,
    isAdmin, isBuyer, isSupplier, isVerifiedSupplier, isApproved, isPending, isBlocked,
    signUp, signIn, signOut, refreshProfile, clearAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
