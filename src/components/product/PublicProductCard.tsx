import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Package } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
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
  const location = supplier?.city
    ? `${supplier.city}, ${supplier.country || offer.country || 'International'}`
    : supplier?.country || offer.country || 'International';

  return (
    <Card
      className={`card-hover group flex h-full flex-col overflow-hidden rounded-[1.4rem] border-border/70 bg-card shadow-none hover:border-accent/30 ${
        className || ''
      }`}
    >
      <Link to={`/products/${offer.id}`} className="relative block overflow-hidden bg-secondary">
        {mainImage ? (
          <div className="aspect-[4/3] overflow-hidden">
            <img
              src={mainImage}
              alt={offer.product_type}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center">
            <Package className="h-10 w-10 text-muted-foreground/30" />
          </div>
        )}
        <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full border border-white/50 bg-[#F7F3EA]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary shadow-sm backdrop-blur">
          <MapPin className="h-3 w-3" />
          {offer.country || supplier?.country || 'International'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/products/${offer.id}`} className="block flex-1 space-y-3">
          {showSupplier && (
            <div className="flex items-center gap-2">
              <Avatar className="h-7 w-7 ring-1 ring-border">
                {supplier?.profile_image ? (
                  <AvatarImage src={supplier.profile_image} alt={supplierName} />
                ) : null}
                <AvatarFallback className="bg-primary text-[10px] font-bold text-primary-foreground">
                  {supplierInitial}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span className="truncate text-xs font-semibold text-primary/85">{supplierName}</span>
                {verified && <VerifiedBadge size="sm" />}
              </div>
              <span className="hidden shrink-0 text-[10px] text-muted-foreground sm:block">{location}</span>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="line-clamp-2 font-heading text-[1.35rem] leading-[1.18] text-primary">
              {offer.product_type}
            </h3>

            {priceText && <p className="text-base font-semibold text-accent">{priceText}</p>}

            {offer.description && (
              <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{offer.description}</p>
            )}
          </div>

          {typeof offer.capacity === 'number' && (
            <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground/80">
              Capacité · {offer.capacity.toLocaleString('fr-FR')}
            </p>
          )}
        </Link>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
          <ProtectedActionButton
            label={actionLabel}
            className="-ml-2 h-9 px-3 text-primary hover:bg-secondary"
            variant="ghost"
            size="sm"
            onAuthorizedClick={() => onAuthorizedContact(offer.user_id)}
            onVisitorClick={onVisitorContact}
          />
          <Link
            to={`/products/${offer.id}`}
            className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary"
          >
            Voir
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
