import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbCiKI4Fsn0YiktXWF0s';

export function WhatsAppChannelSection() {
  return (
    <section className="py-10 bg-secondary/50">
      <div className="container">
        <div className="max-w-xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success/10">
            <MessageCircle className="h-6 w-6 text-success" />
          </div>
          <h2 className="text-xl font-bold">📢 Chaîne WhatsApp officielle TRADELINK</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Rejoignez notre chaîne WhatsApp pour recevoir les opportunités, annonces et mises à jour officielles.
          </p>
          <Button variant="success" size="lg" className="gap-2" asChild>
            <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-5 w-5" />
              Rejoindre la chaîne WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function PublicFooter() {
  return (
    <footer className="py-8 border-t border-border bg-background">
      <div className="container">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center">
              <span className="text-sm font-bold text-white">T</span>
            </div>
            <span className="font-bold text-lg">TRADELINK</span>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            Connecter les opportunités, faciliter le commerce.
          </p>
          <div className="flex gap-5 text-xs text-muted-foreground">
            <Link to="/about" className="hover:text-foreground transition-colors">À propos</Link>
            <Link to="/help" className="hover:text-foreground transition-colors">Aide</Link>
            <Link to="/login" className="hover:text-foreground transition-colors">Connexion</Link>
          </div>
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} TRADELINK. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
