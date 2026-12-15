import React from 'react';
import { ShieldCheck, Handshake, TrendingUp, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const advantages = [
  {
    icon: Handshake,
    title: 'Mise en relation directe',
    description: 'Connectez-vous directement avec des acheteurs et fournisseurs qualifiés.',
  },
  {
    icon: TrendingUp,
    title: 'Opportunités réelles',
    description: 'Accédez à des offres et demandes commerciales vérifiées et actualisées.',
  },
  {
    icon: ShieldCheck,
    title: 'Acteurs vérifiés',
    description: 'Tous les fournisseurs sont vérifiés par notre équipe pour garantir la confiance.',
  },
  {
    icon: Globe,
    title: 'Plateforme accessible',
    description: 'Commerce national et international, accessible sur mobile et desktop.',
  },
];

export function AdvantagesSection() {
  return (
    <section className="py-12 md:py-20 bg-muted/30">
      <div className="container">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Pourquoi TRADELINK ?</h2>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto">
            Une plateforme pensée pour le commerce moderne, sécurisée et efficace.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {advantages.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="card-hover border-0 bg-card group">
              <CardContent className="p-5 text-center">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Icon className="h-6 w-6 text-accent" />
                </div>
                <h3 className="font-semibold text-sm mb-1.5">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
