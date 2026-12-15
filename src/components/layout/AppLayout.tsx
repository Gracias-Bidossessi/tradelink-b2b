import React from 'react';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { useAuth } from '@/contexts/AuthContext';

interface AppLayoutProps {
  children: React.ReactNode;
  hideNav?: boolean;
}

export function AppLayout({ children, hideNav = false }: AppLayoutProps) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className={`flex-1 ${user && !hideNav ? 'pb-20 md:pb-0' : ''}`}>
        {children}
      </main>
      {!hideNav && <MobileNav />}
    </div>
  );
}
