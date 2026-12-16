import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbCiKI4Fsn0YiktXWF0s';

export function WhatsAppChannelSection() {
  return (
    <section className="bg-background pb-16 pt-4 md:pb-24">
      <div className="container">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-10 text-primary-foreground md:px-12 md:py-14">
          <div className="absolute inset-0 hero-gradient" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#d7b26d]/20 blur-[90px]"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow text-[hsl(var(--accent-soft))]">Canal officiel</p>
              <h2 className="mt-3 font-heading text-3xl leading-tight text-white md:text-4xl">
                Les opportunités, aussi sur WhatsApp.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/65">
                Rejoignez la chaîne officielle TRADELINK pour recevoir les nouvelles offres,
                les annonces et les mises à jour de la plateforme.
              </p>
            </div>
            <Button variant="gold" size="lg" className="w-fit shrink-0" asChild>
              <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                Rejoindre la chaîne
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.5fr_0.8fr_0.8fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-primary-foreground/10 ring-1 ring-primary-foreground/15">
              <span className="font-heading text-[24px] leading-none text-[hsl(var(--accent-soft))]">T</span>
            </span>
            <span className="text-[16px] font-extrabold tracking-[0.18em]">TRADELINK</span>
          </div>
          <p className="mt-5 max-w-xs font-heading text-2xl leading-snug text-primary-foreground/85">
            Connecter les opportunités, faciliter le commerce.
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary-foreground/50">
            La plateforme de mise en relation entre acheteurs et fournisseurs vérifiés.
          </p>
        </div>

        <div>
          <p className="eyebrow text-[hsl(var(--accent-soft))]">Explorer</p>
          <ul className="mt-5 space-y-3 text-sm text-primary-foreground/65">
            <li><Link to="/browse" className="transition-colors hover:text-white">Offres &amp; demandes</Link></li>
            <li><Link to="/register" className="transition-colors hover:text-white">Créer un compte</Link></li>
            <li><Link to="/login" className="transition-colors hover:text-white">Se connecter</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-[hsl(var(--accent-soft))]">Informations</p>
          <ul className="mt-5 space-y-3 text-sm text-primary-foreground/65">
            <li><Link to="/about" className="transition-colors hover:text-white">À propos</Link></li>
            <li><Link to="/help" className="transition-colors hover:text-white">Aide</Link></li>
            <li><Link to="/payment-terms" className="transition-colors hover:text-white">Conditions de paiement</Link></li>
            <li><Link to="/seller-terms" className="transition-colors hover:text-white">Conditions vendeurs</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-[hsl(var(--accent-soft))]">Rester informé</p>
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-primary-foreground/75 transition-colors hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
            Chaîne WhatsApp officielle
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <p className="mt-3 text-xs leading-relaxed text-primary-foreground/40">
            Les échanges entre membres se poursuivent dans la messagerie de la plateforme.
          </p>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10">
        <div className="container flex flex-col gap-2 py-6 text-xs text-primary-foreground/40 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} TRADELINK. Tous droits réservés.</p>
          <p>Commerce B2B · Afrique &amp; international</p>
        </div>
      </div>
    </footer>
  );
}
