import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const PAGE_SIZE = 12;

export function useInfiniteOffers(searchQuery: string) {
  return useInfiniteQuery({
    queryKey: ['browse-offers', searchQuery],
    queryFn: async ({ pageParam = 0 }) => {
      let query = supabase
        .from('supplier_offers')
        .select('*')
        .eq('status', 'active')
        .eq('approved', true)
        .order('created_at', { ascending: false })
        .range(pageParam * PAGE_SIZE, (pageParam + 1) * PAGE_SIZE - 1);

      if (searchQuery) {
        query = query.ilike('product_type', `%${searchQuery}%`);
      }

      const { data: offersData, error } = await query;
      if (error) throw error;

      const userIds = [...new Set((offersData || []).map((o) => o.user_id))];
      if (userIds.length === 0) return { items: [], nextPage: undefined };

      const [{ data: profiles }, { data: roles }] = await Promise.all([
        supabase.from('public_profiles').select('id, full_name, company_name, city, country, profile_image').in('id', userIds),
        supabase.from('user_roles').select('user_id, verified').in('user_id', userIds),
      ]);

      const items = (offersData || []).map((o) => {
        const profile = profiles?.find((p) => p.id === o.user_id);
        const role = roles?.find((r) => r.user_id === o.user_id);
        const images = [...(o.product_image ? [o.product_image] : []), ...(o.product_images || [])].filter(
          (img, i, arr) => arr.indexOf(img) === i
        );
        return { ...o, profile, verified: role?.verified || false, images };
      });

      return {
        items,
        nextPage: items.length === PAGE_SIZE ? pageParam + 1 : undefined,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 0,
  });
}

export function useInfiniteRequests(searchQuery: string) {
  return useInfiniteQuery({
    queryKey: ['browse-requests', searchQuery],
    queryFn: async ({ pageParam = 0 }) => {
      let query = supabase
        .from('buyer_requests')
        .select('*')
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .range(pageParam * PAGE_SIZE, (pageParam + 1) * PAGE_SIZE - 1);

      if (searchQuery) {
        query = query.ilike('product_type', `%${searchQuery}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      const userIds = [...new Set((data || []).map((r) => r.user_id))];
      if (userIds.length === 0) return { items: [], nextPage: undefined };

      const { data: profiles } = await supabase
        .from('public_profiles')
        .select('id, full_name, company_name, country')
        .in('id', userIds);

      const items = (data || []).map((r) => {
        const profile = profiles?.find((p) => p.id === r.user_id);
        return { ...r, profile };
      });

      return {
        items,
        nextPage: items.length === PAGE_SIZE ? pageParam + 1 : undefined,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 0,
  });
}
