import React, { useState, useEffect, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { getCurrencySymbol } from '@/lib/currencies';
import {
  DollarSign, TrendingUp, Receipt, Download, Calendar, ShieldCheck,
  ArrowUpDown, CheckCircle, XCircle, Clock,
} from 'lucide-react';
import { toast } from 'sonner';

interface Transaction {
  id: string;
  user_id: string;
  invoice_number: string;
  reference_fedapay: string | null;
  amount_service: number;
  commission_tradelink: number;
  amount_total: number;
  currency: string;
  payment_method: string | null;
  status: string;
  escrow_status: string;
  created_at: string;
}

export default function AdminFinance() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });
    setLoadError(!!error);
    if (!error && data) setTransactions(data as Transaction[]);
    setIsLoading(false);
  };

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (dateFrom && t.created_at < dateFrom) return false;
      if (dateTo && t.created_at > dateTo + 'T23:59:59') return false;
      return true;
    });
  }, [transactions, dateFrom, dateTo]);

  const totalPayments = filtered.filter((t) => t.status === 'success').reduce((s, t) => s + t.amount_total, 0);
  const totalCommissions = filtered.filter((t) => t.status === 'success').reduce((s, t) => s + t.commission_tradelink, 0);
  const totalCount = filtered.length;
  const successCount = filtered.filter((t) => t.status === 'success').length;

  const releaseEscrow = async (txnId: string) => {
    const { error } = await supabase
      .from('transactions')
      .update({ escrow_status: 'released', escrow_released_at: new Date().toISOString() })
      .eq('id', txnId);
    if (error) {
      toast.error('Erreur');
    } else {
      setTransactions((prev) =>
        prev.map((t) => (t.id === txnId ? { ...t, escrow_status: 'released' } : t))
      );
      toast.success('Fonds libérés');
    }
  };

  const exportCSV = () => {
    const headers = ['Facture', 'Date', 'Service', 'Commission', 'Total', 'Devise', 'Méthode', 'Statut', 'Escrow'];
    const rows = filtered.map((t) => [
      t.invoice_number,
      new Date(t.created_at).toLocaleDateString('fr-FR'),
      t.amount_service,
      t.commission_tradelink,
      t.amount_total,
      t.currency,
      t.payment_method || '',
      t.status,
      t.escrow_status,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tradelink-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusIcon = (s: string) => {
    if (s === 'success') return <CheckCircle className="h-4 w-4 text-success" />;
    if (s === 'failed') return <XCircle className="h-4 w-4 text-destructive" />;
    return <Clock className="h-4 w-4 text-warning" />;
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
      <div className="container py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Finance</h1>
              <p className="text-sm text-muted-foreground">Dashboard financier admin</p>
            </div>
          </div>
          <Button variant="outline" onClick={exportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {loadError && (
          <div className="mb-4 p-4 rounded-lg border border-destructive/30 bg-destructive/5 text-sm text-destructive flex items-center justify-between gap-3">
            <span>Impossible de charger les transactions.</span>
            <Button size="sm" variant="outline" onClick={() => void fetchTransactions()}>Réessayer</Button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-xl font-bold">{totalPayments.toLocaleString('fr-FR')}</p>
                  <p className="text-xs text-muted-foreground">Total encaissé</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-xl font-bold">{totalCommissions.toLocaleString('fr-FR')}</p>
                  <p className="text-xs text-muted-foreground">Commissions TL</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Receipt className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold">{totalCount}</p>
                  <p className="text-xs text-muted-foreground">Transactions</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-xl font-bold">{successCount}</p>
                  <p className="text-xs text-muted-foreground">Réussies</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-40" placeholder="Du" />
            <span className="text-muted-foreground">—</span>
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-40" placeholder="Au" />
          </div>
        </div>

        {/* Transaction list */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 text-muted-foreground font-medium">Facture</th>
                    <th className="text-left p-3 text-muted-foreground font-medium">Date</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">Service</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">Commission</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">Total</th>
                    <th className="text-center p-3 text-muted-foreground font-medium">Statut</th>
                    <th className="text-center p-3 text-muted-foreground font-medium">Escrow</th>
                    <th className="text-center p-3 text-muted-foreground font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-muted-foreground">
                        Aucune transaction
                      </td>
                    </tr>
                  ) : (
                    filtered.map((t) => {
                      const sym = getCurrencySymbol(t.currency);
                      return (
                        <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                          <td className="p-3 font-mono text-xs">{t.invoice_number}</td>
                          <td className="p-3 text-xs">{new Date(t.created_at).toLocaleDateString('fr-FR')}</td>
                          <td className="p-3 text-right">{sym} {t.amount_service.toLocaleString('fr-FR')}</td>
                          <td className="p-3 text-right text-accent">{sym} {t.commission_tradelink.toLocaleString('fr-FR')}</td>
                          <td className="p-3 text-right font-semibold">{sym} {t.amount_total.toLocaleString('fr-FR')}</td>
                          <td className="p-3 text-center">{statusIcon(t.status)}</td>
                          <td className="p-3 text-center">
                            <Badge variant="outline" className="text-xs capitalize">{t.escrow_status.replace('_', ' ')}</Badge>
                          </td>
                          <td className="p-3 text-center">
                            {t.status === 'success' && t.escrow_status === 'on_hold' && (
                              <Button size="sm" variant="success" onClick={() => releaseEscrow(t.id)}>
                                <ShieldCheck className="h-3 w-3 mr-1" />
                                Libérer
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
