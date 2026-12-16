import React from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ShieldCheck, Handshake, TrendingUp } from 'lucide-react';

/**
 * Coquille d'authentification : panneau de marque à gauche, formulaire à droite.
 * Le panneau disparaît sur mobile pour laisser toute la place au formulaire.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <AppLayout hideNav>
      <div className="container max-w-6xl py-6 md:py-12">
        <div className="grid overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-soft lg:grid-cols-[0.95fr_1.05fr]">
          <aside className="relative hidden overflow-hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
            <div className="absolute inset-0 hero-gradient" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 paper-grid opacity-10" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -bottom-28 -right-24 h-72 w-72 rounded-full bg-[#d7b26d]/20 blur-[80px]"
              aria-hidden="true"
            />

            <Link to="/" className="relative flex items-center gap-2.5" aria-label="TRADELINK — accueil">
              <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-white/10">
                <span className="font-heading text-[24px] leading-none text-[hsl(var(--accent-soft))]">T</span>
              </span>
              <span className="text-[16px] font-extrabold tracking-[0.18em] text-white">TRADELINK</span>
            </Link>

            <div className="relative my-16">
              <p className="eyebrow text-[hsl(var(--accent-soft))]">Espace membre</p>
              <h2 className="mt-4 font-heading text-4xl leading-[1.05] text-white">
                Le commerce qui se fait{' '}
                <em className="italic text-[hsl(var(--accent-soft))]">en confiance.</em>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
                Acheteurs et fournisseurs vérifiés, réunis sur une même place de marché.
              </p>
              <ul className="mt-8 space-y-3 text-sm text-white/70">
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[hsl(var(--accent-soft))]" />
                  Fournisseurs vérifiés par notre équipe
                </li>
                <li className="flex items-center gap-2.5">
                  <Handshake className="h-4 w-4 text-[hsl(var(--accent-soft))]" />
                  Contact direct dans la messagerie
                </li>
                <li className="flex items-center gap-2.5">
                  <TrendingUp className="h-4 w-4 text-[hsl(var(--accent-soft))]" />
                  Opportunités publiées en continu
                </li>
              </ul>
            </div>

            <p className="relative text-[11px] text-white/35">
              © {new Date().getFullYear()} TRADELINK
            </p>
          </aside>

          <div className="flex items-center justify-center p-6 py-10 sm:p-10 lg:p-12">
            {children}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
