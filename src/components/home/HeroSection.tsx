import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Handshake, ShieldCheck, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -left-20 w-60 h-60 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative container py-16 md:py-24 lg:py-32">
        <div className="max-w-3xl mx-auto text-center text-white">
          {/* Logo mark */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
            <span className="text-3xl font-black text-accent">T</span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 leading-tight tracking-tight">
            TRADELINK – Plateforme de mise en relation commerciale internationale
          </h1>

          <p className="text-base md:text-lg text-white/80 mb-8 max-w-xl mx-auto leading-relaxed">
            Connectez acheteurs et vendeurs, explorez des opportunités vérifiées et développez votre activité commerciale en toute sécurité.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
            <Button size="lg" variant="gold" className="text-base px-8 py-6 shadow-lg shadow-accent/25" asChild>
              <Link to="/register">
                Créer un compte
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-base px-8 py-6 bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm" asChild>
              <Link to="/login">Se connecter</Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-white/70">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-accent" />
              Acteurs vérifiés
            </span>
            <span className="flex items-center gap-1.5">
              <Handshake className="h-4 w-4 text-accent" />
              Mise en relation directe
            </span>
            <span className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-accent" />
              Opportunités réelles
            </span>
          </div>
        </div>
      </div>

      <div className="h-16 bg-background" style={{
        clipPath: 'ellipse(75% 100% at 50% 100%)',
        marginTop: '-4rem'
      }} />
    </section>
  );
}
