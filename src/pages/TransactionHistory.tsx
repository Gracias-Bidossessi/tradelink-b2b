import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { getCurrencySymbol } from '@/lib/currencies';
import { Receipt, Download, FileText } from 'lucide-react';

interface Transaction {
  id: string;
  invoice_number: string;
  amount_service: number;
  commission_tradelink: number;
  amount_total: number;
  currency: string;
  payment_method: string | null;
  status: string;
  escrow_status: string;
  created_at: string;
}

export default function TransactionHistory() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    const { data, error: loadError } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });
    if (loadError) {
      setError(loadError.message);
    } else {
      setTransactions((data as Transaction[]) || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    void loadTransactions();
  }, [user]);

  const statusLabel: Record<string, { label: string; color: string }> = {
    pending: { label: 'En attente', color: 'bg-warning/15 text-warning border-warning/30' },
    success: { label: 'Réussi', color: 'bg-success/15 text-success border-success/30' },
    failed: { label: 'Échoué', color: 'bg-destructive/15 text-destructive border-destructive/30' },
  };

  const escrowLabel: Record<string, string> = {
    on_hold: 'En séquestre',
    released: 'Libéré',
    disputed: 'Litige',
  };

  const downloadInvoice = (txn: Transaction) => {
    // Generate simple text invoice for download
    const content = `
═══════════════════════════════════════
        FACTURE TRADELINK
═══════════════════════════════════════

Numéro: ${txn.invoice_number}
Date: ${new Date(txn.created_at).toLocaleDateString('fr-FR')}

───────────────────────────────────────
Montant du service:     ${getCurrencySymbol(txn.currency)} ${txn.amount_service.toLocaleString('fr-FR')}
Commission TRADELINK:   ${getCurrencySymbol(txn.currency)} ${txn.commission_tradelink.toLocaleString('fr-FR')}
───────────────────────────────────────
TOTAL PAYÉ:             ${getCurrencySymbol(txn.currency)} ${txn.amount_total.toLocaleString('fr-FR')}

Méthode: ${txn.payment_method || 'N/A'}
Statut: ${statusLabel[txn.status]?.label || txn.status}

═══════════════════════════════════════
TRADELINK - Plateforme B2B
gracias-bidossessi.github.io/tradelink-b2b
═══════════════════════════════════════
    `.trim();

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${txn.invoice_number}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="container py-6">
          <LoadingSpinner size="lg" text="Chargement..." className="py-20" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container py-6 max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <Receipt className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Mes Transactions</h1>
            <p className="text-sm text-muted-foreground">Historique et factures</p>
          </div>
        </div>

        {error ? (
          <div className="text-center py-12 space-y-3">
            <p className="text-muted-foreground">Impossible de charger vos transactions.</p>
            <Button variant="outline" size="sm" onClick={() => void loadTransactions()}>Réessayer</Button>
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Aucune transaction"
            description="Vos transactions apparaîtront ici après un paiement."
          />
        ) : (
          <div className="space-y-3">
            {transactions.map((txn) => {
              const sym = getCurrencySymbol(txn.currency);
              const st = statusLabel[txn.status] || { label: txn.status, color: '' };
              return (
                <Card key={txn.id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-medium">{txn.invoice_number}</span>
                          <Badge variant="outline" className={st.color}>{st.label}</Badge>
                          {txn.status === 'success' && (
                            <Badge variant="outline" className="text-xs">{escrowLabel[txn.escrow_status] || txn.escrow_status}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {new Date(txn.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                          {txn.payment_method && ` • ${txn.payment_method}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="font-semibold">{sym} {txn.amount_total.toLocaleString('fr-FR')}</p>
                          <p className="text-xs text-muted-foreground">dont {sym} {txn.commission_tradelink.toLocaleString('fr-FR')} commission</p>
                        </div>
                        {txn.status === 'success' && (
                          <Button size="sm" variant="outline" onClick={() => downloadInvoice(txn)}>
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
