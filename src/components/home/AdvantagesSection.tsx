import React from 'react';
import { ShieldCheck, Handshake, TrendingUp, Globe } from 'lucide-react';

const advantages = [
  {
    icon: Handshake,
    title: 'Mise en relation directe',
    description: 'Parlez directement aux acheteurs et fournisseurs qualifiés, sans intermédiaire.',
  },
  {
    icon: TrendingUp,
    title: 'Opportunités réelles',
    description: 'Des offres et des demandes publiées par les membres, vérifiées et actualisées.',
  },
  {
    icon: ShieldCheck,
    title: 'Acteurs vérifiés',
    description: 'Chaque fournisseur est examiné par notre équipe avant d’être publié.',
  },
  {
    icon: Globe,
    title: 'Sans frontières',
    description: 'Un commerce national et international, accessible sur mobile comme sur ordinateur.',
  },
];

export function AdvantagesSection() {
  return (
    <section className="relative overflow-hidden border-y border-border/70 bg-secondary/45 py-16 md:py-24">
      <div className="container grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="eyebrow text-accent">Pourquoi TRADELINK</p>
          <h2 className="mt-4 font-heading text-4xl leading-[1.05] text-primary md:text-5xl">
            Moins de bruit.
            <br />
            <em className="italic text-accent">Plus de confiance.</em>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
            Une plateforme pensée pour le commerce moderne : des informations utiles, des
            interlocuteurs identifiés et un échange qui reste simple.
          </p>
        </div>

        <div className="grid gap-x-8 sm:grid-cols-2">
          {advantages.map(({ icon: Icon, title, description }, index) => (
            <div key={title} className="group border-t border-border/70 py-6">
              <div className="flex items-start justify-between">
                <span className="font-heading text-2xl italic leading-none text-accent">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Icon className="h-5 w-5 text-muted-foreground/60 transition-colors group-hover:text-accent" />
              </div>
              <h3 className="mt-5 font-heading text-2xl leading-tight text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
