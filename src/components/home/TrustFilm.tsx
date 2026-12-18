import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { GlassMonogram } from '@/components/home/GlassMonogram';
import { useHeroMarket } from '@/hooks/useHeroMarket';
import { cn } from '@/lib/utils';

const HEADER_OFFSET = 72;

interface Chapter {
  index: string;
  tab: string;
  label: string;
  title: string;
  body: string;
  value?: string | number;
  valueLabel?: string;
  cta?: string;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return reduced;
}

export function TrustFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const { data } = useHeroMarket();

  const chapters: Chapter[] = [
    {
      index: '01',
      tab: 'Vérifier',
      label: 'La vérification',
      title: 'Un fournisseur contrôlé avant la mise en relation.',
      body:
        "Notre équipe examine les profils fournisseurs. Seuls les comptes validés et leurs offres approuvées apparaissent sur le marché.",
      value: data?.suppliersCount,
      valueLabel: 'fournisseurs vérifiés',
    },
    {
      index: '02',
      tab: 'Trouver',
      label: 'Le marché',
      title: 'Des offres publiées par des membres actifs.',
      body:
        "Parcourez les produits proposés et les demandes des acheteurs, en Afrique comme à l'international. Le marché est mis à jour en continu.",
      value: data?.offersCount,
      valueLabel: 'offres actives',
    },
    {
      index: '03',
      tab: 'Échanger',
      label: "L'échange",
      title: 'Le contact, directement dans TRADELINK.',
      body:
        "Choisissez une offre, écrivez au fournisseur et poursuivez la discussion dans la messagerie. Les échanges restent entre vous.",
      valueLabel: 'Messagerie intégrée',
      cta: 'Explorer les offres',
    },
  ];

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const viewport = window.innerHeight;
      const start = section.offsetTop - HEADER_OFFSET;
      const span = Math.max(1, section.offsetHeight - viewport + HEADER_OFFSET);
      const raw = (window.scrollY - start) / span;
      const p = Math.min(1, Math.max(0, raw));
      progressRef.current = p;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }

      const next = Math.min(2, Math.floor(p * 3));
      setActive((previous) => (previous === next ? previous : next));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion]);

  const goToChapter = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const viewport = window.innerHeight;
    const start = section.offsetTop - HEADER_OFFSET;
    const span = Math.max(1, section.offsetHeight - viewport + HEADER_OFFSET);
    const target = start + span * ((index + 0.5) / 3);
    window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
  };

  if (reducedMotion) {
    return (
      <section id="parcours" aria-labelledby="parcours-titre" className="relative bg-[#071e2c] text-white">
        <div className="container py-16 md:py-24">
          <p className="eyebrow text-[hsl(var(--accent-soft))]">Le parcours TRADELINK</p>
          <h2 id="parcours-titre" className="mt-4 max-w-3xl font-heading text-4xl leading-[1.05] text-white md:text-5xl">
            Comment fonctionne la place de marché.
          </h2>
          <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_0.8fr]">
            <div className="space-y-10">
              {chapters.map((chapter) => (
                <article key={chapter.index} className="border-l border-white/15 pl-5">
                  <p className="eyebrow text-[hsl(var(--accent-soft))]">
                    {chapter.index} / {chapter.label}
                  </p>
                  <h3 className="mt-3 max-w-xl font-heading text-3xl leading-tight text-white">
                    {chapter.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65">{chapter.body}</p>
                  {(chapter.value !== undefined || chapter.valueLabel) && (
                    <p className="mt-4 text-sm text-[hsl(var(--accent-soft))]">
                      {chapter.value !== undefined && (
                        <span className="mr-2 font-heading text-3xl">{chapter.value}</span>
                      )}
                      {chapter.valueLabel}
                    </p>
                  )}
                  {chapter.cta && (
                    <Link
                      to="/browse"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--accent-soft))] underline-offset-4 hover:underline"
                    >
                      {chapter.cta}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  )}
                </article>
              ))}
            </div>
            <div className="mx-auto aspect-square w-[min(70vw,420px)] self-center">
              <GlassMonogram progressRef={progressRef} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="parcours" aria-labelledby="parcours-titre" className="relative bg-[#071e2c] text-white">
      <div className="relative h-[285vh] md:h-[310vh]">
        <div className="sticky top-[72px] flex h-[calc(100svh-72px)] flex-col overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(100%_85%_at_72%_45%,rgba(38,84,110,0.62),transparent_62%),linear-gradient(180deg,#071e2c_0%,#0a2638_48%,#061a29_100%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[75vw] w-[75vw] max-h-[900px] max-w-[900px] -translate-y-1/2 translate-x-[15%] rounded-full bg-[radial-gradient(circle,rgba(216,179,108,0.15),transparent_62%)] blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -left-48 bottom-[-20%] h-[480px] w-[480px] rounded-full border border-white/[0.06]"
            aria-hidden="true"
          />

          <div className="container relative flex h-full flex-col pb-5 pt-5 md:pb-8 md:pt-7">
            <div className="flex items-center justify-between gap-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">
              <span className="flex items-center gap-3">
                <span className="h-px w-8 bg-[hsl(var(--accent-soft))]" aria-hidden="true" />
                Le parcours TRADELINK
              </span>
              <span aria-hidden="true">
                0{active + 1} <span className="text-white/40">/ 03</span>
              </span>
            </div>

            <h2 id="parcours-titre" className="sr-only">
              Comment fonctionne la place de marché TRADELINK
            </h2>

            <div className="grid min-h-0 flex-1 items-center gap-3 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
              <div className="relative z-10 grid min-w-0">
                {chapters.map((chapter, i) => {
                  const isActive = active === i;
                  return (
                    <div
                      key={chapter.index}
                      className={cn(
                        'col-start-1 row-start-1 transition-all duration-700 ease-out',
                        isActive
                          ? 'pointer-events-auto translate-y-0 opacity-100 blur-none'
                          : 'pointer-events-none translate-y-4 opacity-0 blur-[6px]',
                      )}
                      aria-hidden={!isActive}
                    >
                      <p className="eyebrow text-[hsl(var(--accent-soft))]">
                        {chapter.index} / {chapter.label}
                      </p>
                      <h3 className="mt-3 max-w-[20ch] font-heading text-[2.2rem] leading-[1.04] tracking-[-0.01em] text-white sm:text-5xl lg:text-[4rem] xl:text-[4.45rem]">
                        {chapter.title}
                      </h3>
                      <p className="mt-4 max-w-[30rem] text-sm leading-relaxed text-white/65 md:mt-5 md:text-base">
                        {chapter.body}
                      </p>

                      {(chapter.value !== undefined || chapter.valueLabel) && (
                        <div className="mt-5 flex items-baseline gap-3 border-l border-[hsl(var(--accent-soft))]/45 pl-4 md:mt-6">
                          {chapter.value !== undefined && (
                            <span className="font-heading text-4xl leading-none text-[hsl(var(--accent-soft))] md:text-5xl">
                              {chapter.value}
                            </span>
                          )}
                          <span className="text-xs leading-snug text-white/65 md:text-sm">
                            {chapter.valueLabel}
                          </span>
                        </div>
                      )}

                      {chapter.cta && (
                        <Link
                          to="/browse"
                          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--accent-soft))] underline-offset-4 hover:underline md:mt-7"
                        >
                          {chapter.cta}
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex min-h-0 items-center justify-center">
                <div className="aspect-square w-[min(56vw,260px)] max-w-full lg:w-[min(35vw,520px)]">
                  <GlassMonogram progressRef={progressRef} />
                </div>
              </div>
            </div>

            <div className="mt-auto pt-3 md:pt-5">
              <div className="relative h-px w-full overflow-hidden bg-white/15" aria-hidden="true">
                <div
                  ref={progressBarRef}
                  className="absolute inset-0 origin-left bg-[hsl(var(--accent-soft))]"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
                {chapters.map((chapter, i) => (
                  <button
                    key={chapter.index}
                    type="button"
                    onClick={() => goToChapter(i)}
                    aria-current={active === i ? 'step' : undefined}
                    className={cn(
                      'text-left transition-colors',
                      active === i ? 'text-[hsl(var(--accent-soft))]' : 'text-white/55 hover:text-white/80',
                    )}
                  >
                    {chapter.index} <span className="ml-1">{chapter.tab}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
