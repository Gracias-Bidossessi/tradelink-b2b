import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Handshake, ShieldCheck, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { formatPriceRange } from '@/lib/currencies';

interface HeroOffer {
  id: string;
  product_type: string;
  product_image: string | null;
  price_min: number | null;
  price_max: number | null;
  currency: string | null;
  country: string | null;
}

export function HeroSection() {
  const { user } = useAuth();

  const { data } = useQuery({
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

  const offers = data?.offers ?? [];
  const featured =
    offers.find((o) => /chaussure/i.test(o.product_type)) ??
    offers.find((o) => o.product_image) ??
    offers[0] ??
    null;
  const priceText = featured
    ? formatPriceRange(featured.price_min, featured.price_max, featured.currency || 'USD')
    : '';

  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 hero-gradient" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 paper-grid opacity-[0.07]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 -top-32 h-[520px] w-[520px] rounded-full bg-[#d7b26d]/20 blur-[110px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-48 -left-32 h-[420px] w-[420px] rounded-full border border-white/5"
        aria-hidden="true"
      />

      <div className="relative container grid gap-16 py-16 md:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:py-28">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 text-[hsl(var(--accent-soft))]">
            <span className="h-px w-9 bg-[hsl(var(--accent-soft))]" aria-hidden="true" />
            <span className="eyebrow">Commerce B2B · Afrique &amp; international</span>
          </div>

          <h1 className="mt-6 text-[2.75rem] leading-[1.04] text-white sm:text-6xl lg:text-[4.5rem]">
            Le commerce qui se fait{' '}
            <em className="font-heading italic text-[hsl(var(--accent-soft))]">en confiance.</em>
          </h1>

          <p className="mt-6 max-w-[36rem] text-base leading-relaxed text-white/70 sm:text-lg">
            TRADELINK réunit acheteurs et fournisseurs vérifiés autour d'opportunités réelles.
            Trouvez le bon partenaire, présentez votre offre et échangez directement.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            {user ? (
              <Button size="lg" variant="gold" asChild>
                <Link to="/dashboard">
                  Ouvrir mon espace
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <Button size="lg" variant="gold" asChild>
                <Link to="/register">
                  Créer mon compte
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            )}
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
              asChild
            >
              <Link to="/browse">
                Explorer les offres
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {!user && (
            <p className="mt-4 text-sm text-white/55">
              Déjà membre ?{' '}
              <Link
                to="/login"
                className="text-[hsl(var(--accent-soft))] underline-offset-4 hover:underline"
              >
                Se connecter
              </Link>
            </p>
          )}

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[hsl(var(--accent-soft))]" />
              Fournisseurs vérifiés
            </li>
            <li className="flex items-center gap-2">
              <Handshake className="h-4 w-4 text-[hsl(var(--accent-soft))]" />
              Contact direct
            </li>
            <li className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[hsl(var(--accent-soft))]" />
              Offres actualisées
            </li>
          </ul>
        </div>

        {/* Vitrine : une offre réelle du marché, dans un cadre ivoire. */}
        <div className="relative mx-auto w-full max-w-[430px]">
          <div className="absolute -inset-5 rounded-[36px] border border-white/10" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[28px] bg-[#F7F3EA] p-2.5 shadow-[0_50px_110px_-45px_rgba(0,0,0,0.85)]">
            {featured ? (
              <>
                <Link
                  to={`/products/${featured.id}`}
                  className="block overflow-hidden rounded-[21px] bg-white"
                  aria-label={`Voir ${featured.product_type}`}
                >
                  {featured.product_image ? (
                    <img
                      src={featured.product_image}
                      alt={featured.product_type}
                      className="h-[250px] w-full object-cover sm:h-[310px]"
                      loading="eager"
                    />
                  ) : (
                    <div className="flex h-[250px] items-center justify-center bg-secondary text-sm text-muted-foreground sm:h-[310px]">
                      Offre TRADELINK
                    </div>
                  )}
                </Link>
                <div className="flex items-end justify-between gap-3 px-3 pb-2 pt-4">
                  <div className="min-w-0">
                    <p className="eyebrow text-muted-foreground/70">Sélection du moment</p>
                    <h2 className="mt-2 line-clamp-1 font-heading text-xl leading-tight text-primary sm:text-2xl">
                      {featured.product_type}
                    </h2>
                    {priceText && <p className="mt-1 text-sm font-semibold text-primary/70">{priceText}</p>}
                  </div>
                  <span className="mb-1 shrink-0 rounded-full bg-success/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-success">
                    Vérifié
                  </span>
                </div>
              </>
            ) : (
              <div className="flex h-[330px] items-center justify-center text-sm text-muted-foreground">
                Le marché se prépare…
              </div>
            )}
          </div>

          <div className="absolute -right-3 -top-5 rounded-2xl border border-white/15 bg-primary/80 px-4 py-3 backdrop-blur-md sm:-right-8">
            <p className="font-heading text-3xl leading-none text-white" aria-label="Nombre d'offres en ligne">
              {data?.offersCount ?? '—'}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/55">offres en ligne</p>
          </div>

          <div className="mt-7 flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-success/15 text-[hsl(var(--accent-soft))]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold leading-none text-white">
                {data?.suppliersCount ?? '—'} fournisseurs vérifiés
              </p>
              <p className="mt-1 text-[11px] text-white/50">Contrôlés par notre équipe</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
