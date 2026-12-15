import React from 'react';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedActionButtonProps {
  label: string;
  onAuthorizedClick: () => void;
  onVisitorClick?: () => void;
  className?: string;
  size?: React.ComponentProps<typeof Button>['size'];
  variant?: React.ComponentProps<typeof Button>['variant'];
  icon?: React.ReactNode;
  visitorMessage?: string;
  pendingMessage?: string;
  blockedMessage?: string;
}

export function ProtectedActionButton({
  label,
  onAuthorizedClick,
  onVisitorClick,
  className,
  size = 'sm',
  variant = 'gold',
  icon,
  visitorMessage = 'Connectez-vous pour interagir avec cette publication.',
  pendingMessage = 'Confirmez votre compte pour interagir avec cette publication.',
  blockedMessage = 'Votre compte est bloqué. Contactez l’assistance.',
}: ProtectedActionButtonProps) {
  const { user, isApproved, isPending, isBlocked } = useAuth();

  const handleClick = () => {
    if (!user) {
      if (onVisitorClick) {
        onVisitorClick();
        return;
      }

      toast.info(visitorMessage);
      return;
    }

    if (isBlocked) {
      toast.error(blockedMessage);
      return;
    }

    if (isPending || !isApproved) {
      toast.info(pendingMessage);
      return;
    }

    onAuthorizedClick();
  };

  return (
    <Button type="button" size={size} variant={variant} className={className} onClick={handleClick}>
      {icon ?? <MessageCircle className="h-4 w-4 mr-2" />}
      {label}
    </Button>
  );
}