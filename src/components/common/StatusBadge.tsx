import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type Status = 'pending' | 'approved' | 'blocked' | 'open' | 'matched' | 'closed' | 'active' | 'inactive' | 'completed' | 'cancelled';

interface StatusBadgeProps {
  status: Status | string;
  className?: string;
}

const statusConfig: Record<Status, { label: string; className: string }> = {
  pending: { label: 'En attente', className: 'bg-warning/15 text-warning border-warning/30' },
  approved: { label: 'Approuvé', className: 'bg-success/15 text-success border-success/30' },
  blocked: { label: 'Bloqué', className: 'bg-destructive/15 text-destructive border-destructive/30' },
  open: { label: 'Ouvert', className: 'bg-primary/15 text-primary border-primary/30' },
  matched: { label: 'Associé', className: 'bg-accent/15 text-accent border-accent/30' },
  closed: { label: 'Clôturé', className: 'bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30' },
  active: { label: 'Actif', className: 'bg-success/15 text-success border-success/30' },
  inactive: { label: 'Inactif', className: 'bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30' },
  completed: { label: 'Terminé', className: 'bg-success/15 text-success border-success/30' },
  cancelled: { label: 'Annulé', className: 'bg-destructive/15 text-destructive border-destructive/30' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status as Status] ?? { label: status, className: '' };
  
  return (
    <Badge 
      variant="outline" 
      className={cn('font-medium capitalize', config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
