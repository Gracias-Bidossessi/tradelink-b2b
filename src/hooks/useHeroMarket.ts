import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface HeroOffer {
  id: string;
  product_type: string;
  product_image: string | null;
  price_min: number | null;
  price_max: number | null;
  currency: string | null;
  country: string | null;
}

export interface HeroMarket {
  offers: HeroOffer[];
  offersCount: number;
  suppliersCount: number;
}

/**
 * Statistiques et offres de la vitrine d'accueil. Le même cache est partagé
 * entre le hero, la section 3D et les listes pour éviter des requêtes en double.
 */
export function useHeroMarket() {
  return useQuery<HeroMarket>({
    queryKey: ['hero-market'],
    queryFn: async () => {
      const [offersRes, offersCountRes, suppliersCountRes] = await Promise.all([
        supabase
          .from('supplier_offers')
          .select('id, product_type, product_image, price_min, price_max, currency, country')
          .eq('status', 'active')
          .eq('approved', true)
          .order('created_at', { ascending: false })
          .limit(12),
        supabase
          .from('supplier_offers')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'active')
          .eq('approved', true),
        supabase
          .from('user_roles')
          .select('user_id', { count: 'exact', head: true })
          .eq('role', 'supplier')
          .eq('verified', true),
      ]);
      if (offersRes.error) throw offersRes.error;
      return {
        offers: (offersRes.data || []) as HeroOffer[],
        offersCount: offersCountRes.count ?? offersRes.data?.length ?? 0,
        suppliersCount: suppliersCountRes.count ?? 0,
      };
    },
    staleTime: 60_000,
  });
}
