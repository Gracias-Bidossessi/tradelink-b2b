import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, MessageCircle, Bell, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { icon: Home, label: 'Accueil', path: '/dashboard' },
  { icon: Search, label: 'Explorer', path: '/browse' },
  { icon: MessageCircle, label: 'Messages', path: '/messages' },
  { icon: Bell, label: 'Alertes', path: '/notifications' },
  { icon: User, label: 'Profil', path: '/profile' },
];

export function MobileNav() {
  const location = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  return (
    <nav className="mobile-nav md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path || location.pathname.startsWith(path + '/');
          
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                'relative flex min-w-[60px] flex-col items-center gap-1 rounded-lg px-3 py-2 transition-colors',
                isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className={cn('h-[18px] w-[18px]', isActive && 'text-primary')} />
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em]">{label}</span>
              {isActive && <span className="absolute bottom-0.5 h-0.5 w-4 rounded-full bg-accent" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
