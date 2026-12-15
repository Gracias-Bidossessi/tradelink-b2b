import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SellerTerms() {
  return (
    <AppLayout>
      <div className="container py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Conditions vendeurs payants</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-4">
            <h3>1. Inscription</h3>
            <p>Tout fournisseur souhaitant vendre sur TRADELINK doit créer un compte et être vérifié par notre équipe d'administration.</p>

            <h3>2. Commission sur les ventes</h3>
            <p>TRADELINK prélève une commission de 3 % sur chaque transaction réussie. Cette commission est automatiquement calculée et transparente pour les deux parties.</p>

            <h3>3. Paiement des fournisseurs</h3>
            <p>Les fonds sont versés aux fournisseurs après validation de la livraison et libération du séquestre. Les délais de versement sont de 1 à 5 jours ouvrables.</p>

            <h3>4. Obligations du vendeur</h3>
            <ul>
              <li>Fournir des descriptions précises de ses produits</li>
              <li>Respecter les délais de livraison annoncés</li>
              <li>Répondre aux messages des acheteurs sous 48h</li>
              <li>Ne pas publier de contenu trompeur ou frauduleux</li>
            </ul>

            <h3>5. Suspension</h3>
            <p>TRADELINK se réserve le droit de suspendre un compte vendeur en cas de non-respect des conditions ou de plaintes répétées.</p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
