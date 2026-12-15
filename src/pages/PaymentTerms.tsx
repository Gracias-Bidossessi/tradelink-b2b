import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PaymentTerms() {
  return (
    <AppLayout>
      <div className="container py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Conditions de paiement</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-4">
            <h3>1. Moyens de paiement acceptés</h3>
            <p>TRADELINK accepte les paiements via Mobile Money (MTN, Moov, Orange) et cartes bancaires (Visa, Mastercard) à travers notre prestataire de paiement sécurisé FedaPay.</p>

            <h3>2. Commission TRADELINK</h3>
            <p>Une commission de 3 % est appliquée sur chaque transaction. Cette commission est clairement affichée avant la validation du paiement et ajoutée au montant du service.</p>

            <h3>3. Séquestre des fonds</h3>
            <p>Les fonds sont placés en séquestre après réception du paiement. Ils sont libérés au fournisseur uniquement après validation de la livraison par l'acheteur ou par décision administrative.</p>

            <h3>4. Devises</h3>
            <p>Les prix sont affichés dans la devise choisie par le fournisseur. Le paiement est effectué dans la devise indiquée. Aucune conversion automatique n'est appliquée.</p>

            <h3>5. Sécurité</h3>
            <p>Toutes les transactions sont traitées via des canaux sécurisés. TRADELINK ne stocke aucune information bancaire ou de carte de crédit.</p>

            <h3>6. Factures</h3>
            <p>Une facture est automatiquement générée après chaque paiement validé. Elle est consultable et téléchargeable depuis l'historique des transactions.</p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
