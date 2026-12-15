import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function RefundPolicy() {
  return (
    <AppLayout>
      <div className="container py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Politique de remboursement</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-4">
            <h3>1. Conditions de remboursement</h3>
            <p>Un remboursement peut être demandé dans les cas suivants :</p>
            <ul>
              <li>Non-livraison du produit ou service dans les délais convenus</li>
              <li>Produit non conforme à la description</li>
              <li>Annulation de la commande avant expédition</li>
            </ul>

            <h3>2. Procédure</h3>
            <p>Pour demander un remboursement, contactez notre support via la plateforme. Un administrateur examinera votre demande sous 48 heures ouvrables.</p>

            <h3>3. Délais</h3>
            <p>Les remboursements approuvés sont traités sous 5 à 10 jours ouvrables selon le moyen de paiement utilisé.</p>

            <h3>4. Commission</h3>
            <p>En cas de remboursement complet, la commission TRADELINK de 3 % est également remboursée.</p>

            <h3>5. Cas non remboursables</h3>
            <p>Les transactions confirmées par les deux parties et les services déjà délivrés ne sont pas éligibles au remboursement, sauf cas de litige avéré.</p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
