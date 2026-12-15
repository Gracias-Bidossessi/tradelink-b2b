import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Package } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { ProtectedActionButton } from '@/components/common/ProtectedActionButton';
import { formatPriceRange } from '@/lib/currencies';

interface ProductSupplier {
  full_name?: string | null;
  company_name?: string | null;
  city?: string | null;
  country?: string | null;
  profile_image?: string | null;
}

interface ProductOffer {
  id: string;
  user_id: string;
  product_type: string;
  description?: string | null;
  price_min?: number | null;
  price_max?: number | null;
  currency?: string | null;
  country?: string | null;
  capacity?: number | null;
  product_image?: string | null;
  product_images?: string[] | null;
}

interface PublicProductCardProps {
  offer: ProductOffer;
  supplier?: ProductSupplier | null;
  verified?: boolean;
  onAuthorizedContact: (userId: string) => void;
  onVisitorContact?: () => void;
  actionLabel?: string;
  className?: string;
  showSupplier?: boolean;
}

export function PublicProductCard({
  offer,
  supplier,
  verified = false,
  onAuthorizedContact,
  onVisitorContact,
  actionLabel = 'Contacter',
  className,
  showSupplier = true,
}: PublicProductCardProps) {
  const priceText = formatPriceRange(offer.price_min ?? null, offer.price_max ?? null, offer.currency || 'USD');
  const mainImage = offer.product_image || offer.product_images?.[0] || null;
  const supplierName = supplier?.company_name || supplier?.full_name || 'Fournisseur';
  const supplierInitial = supplierName.charAt(0).toUpperCase() || 'F';
  const location = supplier?.city ? `${supplier.city}, ${supplier.country || offer.country || 'International'}` : supplier?.country || offer.country || 'International';

  return (
    <Card className={`card-hover border overflow-hidden h-full flex flex-col ${className || ''}`}>
      <Link to={`/products/${offer.id}`} className="block">
        {mainImage ? (
          <div className="h-44 overflow-hidden bg-muted">
            <img
              src={mainImage}
              alt={offer.product_type}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="h-44 bg-muted flex items-center justify-center">
            <Package className="h-10 w-10 text-muted-foreground/30" />
          </div>
        )}
      </Link>

      <CardContent className="p-4 flex-1 flex flex-col gap-3">
        <Link to={`/products/${offer.id}`} className="block space-y-2">
          {showSupplier && (
            <div className="flex items-center gap-2">
              <Avatar className="h-7 w-7">
                {supplier?.profile_image ? (
                  <AvatarImage src={supplier.profile_image} alt={supplierName} />
                ) : null}
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                  {supplierInitial}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium truncate">{supplierName}</span>
                  {verified && <VerifiedBadge size="sm" />}
                </div>
                <p className="text-[10px] text-muted-foreground flex items-center gap-1 truncate">
                  <MapPin className="h-2.5 w-2.5 flex-shrink-0" />
                  <span className="truncate">{location}</span>
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <h3 className="font-semibold text-sm line-clamp-1">{offer.product_type}</h3>

            {priceText && (
              <p className="text-sm font-bold text-accent">{priceText}</p>
            )}

            {offer.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">{offer.description}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="max-w-full">
              <MapPin className="h-3 w-3 mr-1" />
              <span className="truncate">{offer.country || supplier?.country || 'International'}</span>
            </Badge>
            {typeof offer.capacity === 'number' && (
              <Badge variant="outline">Capacité: {offer.capacity}</Badge>
            )}
          </div>
        </Link>

        <ProtectedActionButton
          label={actionLabel}
          className="w-full mt-auto"
          onAuthorizedClick={() => onAuthorizedContact(offer.user_id)}
          onVisitorClick={onVisitorContact}
        />
      </CardContent>
    </Card>
  );
}