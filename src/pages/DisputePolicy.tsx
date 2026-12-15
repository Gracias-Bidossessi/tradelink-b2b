import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DisputePolicy() {
  return (
    <AppLayout>
      <div className="container py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Politique de litiges financiers</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-4">
            <h3>1. Ouverture d'un litige</h3>
            <p>En cas de désaccord sur une transaction, l'acheteur ou le fournisseur peut ouvrir un litige via la plateforme. Le statut de la transaction passe alors en « disputed » (litige).</p>

            <h3>2. Séquestre en cas de litige</h3>
            <p>Lorsqu'un litige est ouvert, les fonds restent bloqués en séquestre jusqu'à résolution.</p>

            <h3>3. Médiation</h3>
            <p>L'équipe TRADELINK intervient comme médiateur. Les deux parties sont invitées à fournir des preuves (messages, photos, documents) dans un délai de 72 heures.</p>

            <h3>4. Résolution</h3>
            <p>Après examen, TRADELINK rend une décision qui peut inclure :</p>
            <ul>
              <li>Libération des fonds au fournisseur</li>
              <li>Remboursement total ou partiel à l'acheteur</li>
              <li>Partage des fonds entre les parties</li>
            </ul>

            <h3>5. Appel</h3>
            <p>Les décisions peuvent faire l'objet d'un appel dans les 7 jours. Un administrateur senior réexaminera le dossier.</p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
