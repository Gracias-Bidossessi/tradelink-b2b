import React from 'react';
import { Lock } from 'lucide-react';

export function PendingBanner() {
  return (
    <div className="bg-warning/10 border border-warning/30 rounded-lg p-3 flex items-start gap-3">
      <Lock className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-medium text-foreground">
          Votre compte est en cours de validation.
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Vous pouvez consulter les produits et demandes, mais les interactions seront activées après confirmation.
        </p>
      </div>
    </div>
  );
}
