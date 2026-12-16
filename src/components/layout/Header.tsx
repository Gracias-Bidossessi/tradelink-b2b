import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Settings, User, Shield, MessageCircle, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbCiKI4Fsn0YiktXWF0s';

const publicNav = [
  { to: '/browse', label: 'Explorer' },
  { to: '/about', label: 'À propos' },
  { to: '/help', label: 'Aide' },
];

const connectedNav = [
  { to: '/dashboard', label: 'Tableau de bord' },
  { to: '/browse', label: 'Explorer' },
  { to: '/messages', label: 'Messages' },
];

export function Header() {
  const { user, profile, userRole, isAdmin, isVerifiedSupplier, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-notifications', user?.id],
    enabled: !!user,
    refetchInterval: 60_000,
    queryFn: async () => {
      const { count, error } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .is('read_at', null);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const roleLabel =
    userRole?.role === 'buyer'
      ? 'Acheteur'
      : userRole?.role === 'supplier'
        ? 'Fournisseur'
        : userRole?.role === 'admin'
          ? 'Administration'
          : 'Compte';

  const nav = user ? connectedNav : publicNav;

  const isActive = (to: string) =>
    to === '/dashboard' ? location.pathname === '/dashboard' : location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <Link to={user ? '/dashboard' : '/'} className="group flex shrink-0 items-center gap-2.5 sm:gap-3" aria-label="TRADELINK — accueil">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-[13px] bg-primary shadow-sm">
            <span className="font-heading text-[24px] font-semibold leading-none text-[hsl(var(--accent-soft))]">T</span>
            <span className="absolute right-[7px] top-[7px] h-1 w-1 rounded-full bg-[hsl(var(--accent-soft))]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[16px] font-extrabold tracking-[0.18em] text-primary">TRADELINK</span>
            <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.24em] text-muted-foreground/80 sm:block">
              B2B · International
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Navigation principale">
          {nav.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground hover:text-primary',
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-[2px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        {user ? (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full p-0 ring-1 ring-border transition hover:ring-accent/60"
                  aria-label="Menu du compte"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={profile?.profile_image || ''} alt={profile?.full_name || ''} />
                    <AvatarFallback className="bg-primary text-[11px] font-semibold text-primary-foreground">
                      {profile?.full_name ? getInitials(profile.full_name) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 rounded-2xl border-border/70 p-2 shadow-xl" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1 px-1 py-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold leading-none">{profile?.full_name}</p>
                      {isVerifiedSupplier && (
                        <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                          ✓ Vérifié
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs leading-none text-muted-foreground">{profile?.email}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">{roleLabel}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg focus:bg-secondary focus:text-primary">
                  <Link to="/profile" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    Profil
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild className="cursor-pointer rounded-lg focus:bg-secondary focus:text-primary">
                    <Link to="/admin" className="cursor-pointer">
                      <Shield className="mr-2 h-4 w-4" />
                      Administration
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg focus:bg-secondary focus:text-primary">
                  <Link to="/settings" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Paramètres
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg focus:bg-secondary focus:text-primary">
                  <a
                    href={WHATSAPP_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cursor-pointer"
                  >
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Chaîne WhatsApp TRADELINK
                  </a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="cursor-pointer rounded-lg text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/login"
              className="px-1.5 text-[13px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline sm:px-2 sm:text-sm"
            >
              Connexion
            </Link>
            <Button asChild size="sm" className="h-10 px-3.5 sm:px-5">
              <Link to="/register">
                <span className="sm:hidden">S'inscrire</span>
                <span className="hidden sm:inline">Créer un compte</span>
                <ArrowUpRight className="hidden h-4 w-4 sm:block" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
