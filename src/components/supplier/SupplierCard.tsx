import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { ImageCarousel } from '@/components/common/ImageCarousel';
import { MapPin, Building2, Calendar, MessageCircle, Navigation } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface SupplierProfile {
  id: string;
  full_name: string;
  company_name?: string;
  company_description?: string;
  city?: string;
  country?: string;
  years_experience?: number;
  created_at: string;
  profile_image?: string;
  latitude?: number;
  longitude?: number;
}

interface SupplierOffer {
  id: string;
  product_type: string;
  capacity: number;
  price_min?: number;
  price_max?: number;
  description?: string;
  product_image?: string;
  product_images?: string[];
  country?: string;
}

interface SupplierCardProps {
  supplier: SupplierProfile;
  offer: SupplierOffer;
  isVerified: boolean;
  userLocation?: { latitude: number; longitude: number };
  onContact: () => void;
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function SupplierCard({
  supplier,
  offer,
  isVerified,
  userLocation,
  onContact,
}: SupplierCardProps) {
  const memberDuration = formatDistanceToNow(new Date(supplier.created_at), { addSuffix: false });
  
  const distance =
    userLocation && supplier.latitude && supplier.longitude
      ? calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          supplier.latitude,
          supplier.longitude
        )
      : null;

  // Combine product_image with product_images array
  const allImages = [
    ...(offer.product_image ? [offer.product_image] : []),
    ...(offer.product_images || []),
  ].filter((img, index, arr) => arr.indexOf(img) === index); // Remove duplicates

  return (
    <Card className="overflow-hidden">
      {/* Product Images */}
      {allImages.length > 0 ? (
        <ImageCarousel images={allImages} className="h-48" showThumbnails={false} />
      ) : (
        <div className="h-48 bg-muted flex items-center justify-center">
          <span className="text-muted-foreground">No images</span>
        </div>
      )}

      <CardContent className="p-4">
        {/* Supplier Info */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold">
                {supplier.company_name || supplier.full_name}
              </h3>
              {isVerified && <VerifiedBadge size="sm" />}
            </div>
            <p className="text-lg font-medium text-accent">{offer.product_type}</p>
          </div>
        </div>

        {/* Company Description */}
        {supplier.company_description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {supplier.company_description}
          </p>
        )}

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge variant="secondary" className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {supplier.city ? `${supplier.city}, ` : ''}{supplier.country || offer.country}
          </Badge>
          <Badge variant="outline">Capacity: {offer.capacity} units</Badge>
          {offer.price_min && offer.price_max && (
            <Badge variant="outline">
              ${offer.price_min} - ${offer.price_max}
            </Badge>
          )}
        </div>

        {/* Supplier Stats */}
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
          {supplier.years_experience && supplier.years_experience > 0 && (
            <span className="flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5" />
              {supplier.years_experience} years exp.
            </span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            Member for {memberDuration}
          </span>
          {distance !== null && (
            <span className="flex items-center gap-1">
              <Navigation className="h-3.5 w-3.5" />
              {distance.toFixed(0)} km away
            </span>
          )}
        </div>

        {/* Contact Button */}
        <Button onClick={onContact} variant="gold" className="w-full">
          <MessageCircle className="h-4 w-4 mr-2" />
          Contact Supplier
        </Button>
      </CardContent>
    </Card>
  );
}
