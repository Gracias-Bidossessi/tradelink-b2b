import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { calculateCommission } from '@/lib/commission';
import { getCurrencySymbol } from '@/lib/currencies';
import { supabase } from '@/integrations/supabase/client';
import { CreditCard, Smartphone, Loader2, ShieldCheck, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amountService: number;
  currency: string;
  description?: string;
  supplierOfferId?: string;
  dealId?: string;
  onPaymentSuccess?: (transactionId: string) => void;
}

export function PaymentDialog({
  open,
  onOpenChange,
  amountService,
  currency,
  description,
  supplierOfferId,
  dealId,
  onPaymentSuccess,
}: PaymentDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const { amountService: svc, commission, amountTotal } = calculateCommission(amountService);
  const sym = getCurrencySymbol(currency);

  const formatAmount = (amount: number) => `${sym} ${amount.toLocaleString('fr-FR')}`;

  const handlePayment = async () => {
    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-payment', {
        body: {
          amount_service: svc,
          currency,
          supplier_offer_id: supplierOfferId,
          deal_id: dealId,
          description,
        },
      });

      if (error) throw error;

      if (data?.payment_url) {
        window.open(data.payment_url, '_blank');
        toast.success('Redirection vers la page de paiement...');
        onPaymentSuccess?.(data.transaction_id);
        onOpenChange(false);
      } else if (data?.payment_token) {
        toast.info('Paiement initié. Vérifiez votre téléphone.');
        onPaymentSuccess?.(data.transaction_id);
        onOpenChange(false);
      } else {
        toast.error('Impossible d\'initier le paiement');
      }
    } catch (err) {
      console.error('Payment error:', err);
      toast.error('Erreur lors du paiement. Veuillez réessayer.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-success" />
            Paiement sécurisé
          </DialogTitle>
          <DialogDescription>
            Paiement via Mobile Money ou carte bancaire
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Payment summary */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Montant du service</span>
              <span className="font-medium">{formatAmount(svc)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Commission TRADELINK (3%)</span>
              <span className="font-medium">{formatAmount(commission)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold text-lg">
              <span>Total à payer</span>
              <span className="text-primary">{formatAmount(amountTotal)}</span>
            </div>
          </div>

          {/* Payment methods */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Moyens de paiement acceptés</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-1">
                <Smartphone className="h-3 w-3" /> MTN Mobile Money
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Smartphone className="h-3 w-3" /> Moov Money
              </Badge>
              <Badge variant="outline" className="gap-1">
                <CreditCard className="h-3 w-3" /> Visa / Mastercard
              </Badge>
            </div>
          </div>

          {/* Escrow notice */}
          <div className="bg-accent/10 border border-accent/20 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">
              <ShieldCheck className="h-3 w-3 inline mr-1 text-accent" />
              Vos fonds sont sécurisés en séquestre jusqu'à validation de la livraison.
            </p>
          </div>

          {/* Legal links */}
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <Link to="/payment-terms" className="underline hover:text-foreground">Conditions de paiement</Link>
            <Link to="/refund-policy" className="underline hover:text-foreground">Politique de remboursement</Link>
            <Link to="/dispute-policy" className="underline hover:text-foreground">Litiges financiers</Link>
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={handlePayment}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Traitement en cours...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Payer {formatAmount(amountTotal)}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
