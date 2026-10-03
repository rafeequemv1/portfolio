
import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../supabase/client';
import HomeLeadModal, { type HomeLeadModalMode } from '../components/HomeLeadModal';
import HomeNewsSection from '../components/HomeNewsSection';
import { Brand, JournalCover, NewsItem, View } from '../types';
import { ROUTES, workshopDetailHref } from '../utils/routes';
import { SEO_SITE_ORIGIN } from '../utils/seo';
import { figureImageDisplayUrl } from '../utils/figureImageUrl';
import { mapNewsItemRow } from '../utils/newsItemMapper';

interface HomeProps {
  navigate?: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, view: View, path: string) => void;
}

const HOME_BRANDS_PREVIEW = 8;

const Home: React.FC<HomeProps> = ({ navigate }) => {
  const [covers, setCovers] = useState<JournalCover[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [brandsExpanded, setBrandsExpanded] = useState(false);
  const [leadModal, setLeadModal] = useState<HomeLeadModalMode | null>(null);

  useEffect(() => {
    const fetchCovers = async () => {
      const { data, error } = await supabase
        .from('journal_covers')
        .select('*')
        .not('cover_image_url', 'is', null)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(25);

      if (!error) {
        const valid = (data || []).filter((item: JournalCover) => Boolean(item.cover_image_url));
        setCovers(valid);
      }
    };

    fetchCovers();
  }, []);

  useEffect(() => {
    const fetchBrands = async () => {
      const { data, error } = await supabase
        .from('brands')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (!error) {
        setBrands((data as Brand[]) || []);
      }
    };

    fetchBrands();
  }, []);

  useEffect(() => {
    const fetchNews = async () => {
      const { data, error } = await supabase
        .from('news_items')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true })
        .order('published_at', { ascending: false })
        .limit(5);

      if (!error) {
        setNewsItems(((data || []) as Record<string, unknown>[]).map(mapNewsItemRow));
      }
    };

    fetchNews();
  }, []);

  const [firstRow, secondRow] = useMemo(() => {
    if (!covers.length) return [[], []] as [JournalCover[], JournalCover[]];
    const midpoint = Math.ceil(covers.length / 2);
    const rowA = covers.slice(0, midpoint);
    const rowB = covers.slice(midpoint);
    return [rowA, rowB.length ? rowB : rowA];
  }, [covers]);

  const buildFullRow = (row: JournalCover[], minItems: number) => {
    if (!row.length) return [];
    const filled: JournalCover[] = [];
    while (filled.length < minItems) {
      filled.push(...row);
    }
    return filled.slice(0, minItems);
  };

  const firstRowFull = useMemo(() => buildFullRow(firstRow, 12), [firstRow]);
  const secondRowFull = useMemo(() => buildFullRow(secondRow, 12), [secondRow]);

  const visibleBrands = useMemo(() => {
    if (brandsExpanded || brands.length <= HOME_BRANDS_PREVIEW) return brands;
    return brands.slice(0, HOME_BRANDS_PREVIEW);
  }, [brands, brandsExpanded]);

  const scrollToNews = () => {
    document.getElementById('home-news')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative flex flex-grow flex-col items-center px-4 pb-12 pt-12 animate-fade-in-up sm:px-6 md:pb-16 md:pt-20">
      <section className="mb-12 max-w-2xl text-center md:mb-16" aria-labelledby="home-hero-heading">
        <h1 id="home-hero-heading" className="mb-5 font-serif text-4xl tracking-tight text-[#37352f] sm:text-5xl md:mb-6 md:text-7xl">
          Rafeeque Mavoor
        </h1>
        <div className="flex items-center justify-center gap-3">
          <span className="h-[1px] w-8 bg-[#37352f]/20"></span>
          <p className="text-[#5c5a57] text-xs md:text-sm uppercase tracking-[0.3em] font-sans font-medium">
            Scientific Illustrator • Educator • Entrepreneur
          </p>
          <span className="h-[1px] w-8 bg-[#37352f]/20"></span>
        </div>
        
        {/* Handwritten Note */}
        <div className="mt-12 opacity-80 rotate-[-2deg]">
           <p className="font-hand text-2xl text-[#5c5a57]">
             Visualizing science, with precision and soul.
           </p>
        </div>

        {newsItems.length > 0 ? (
          <button
            type="button"
            onClick={scrollToNews}
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#37352f]/15 bg-white/70 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#37352f]/75 shadow-sm transition-colors hover:border-[#37352f]/25 hover:bg-white hover:text-[#37352f]"
          >
            Latest news
            <span aria-hidden className="text-[#37352f]/45">↓</span>
          </button>
        ) : null}

      </section>

      <section className="mb-10 max-w-2xl px-1 text-center sm:max-w-3xl md:mb-12" aria-labelledby="home-intro-heading">
        <h2 id="home-intro-heading" className="mb-4 font-serif text-2xl tracking-tight text-[#37352f] sm:text-3xl">
          Scientific illustration for journals and labs
        </h2>
        <p className="text-sm leading-relaxed text-[#5c5a57] sm:text-base">
          From{' '}
          <a
            href={`${SEO_SITE_ORIGIN}${ROUTES.portfolioCovers}`}
            className="text-[#37352f] underline decoration-[#37352f]/25 underline-offset-2 transition-colors hover:decoration-[#37352f]/60"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate(e, 'portfolio', ROUTES.portfolioCovers);
              }
            }}
          >
            journal covers
          </a>
          ,{' '}
          <a
            href={`${SEO_SITE_ORIGIN}${ROUTES.portfolioFigures}`}
            className="text-[#37352f] underline decoration-[#37352f]/25 underline-offset-2 transition-colors hover:decoration-[#37352f]/60"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate(e, 'portfolio', ROUTES.portfolioFigures);
              }
            }}
          >
            research figures
          </a>
          , and{' '}
          <a
            href={`${SEO_SITE_ORIGIN}${ROUTES.portfolioAbstracts}`}
            className="text-[#37352f] underline decoration-[#37352f]/25 underline-offset-2 transition-colors hover:decoration-[#37352f]/60"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate(e, 'portfolio', ROUTES.portfolioAbstracts);
              }
            }}
          >
            graphical abstracts
          </a>
          , plus{' '}
          <a
            href={`${SEO_SITE_ORIGIN}${ROUTES.services}`}
            className="text-[#37352f] underline decoration-[#37352f]/25 underline-offset-2 transition-colors hover:decoration-[#37352f]/60"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate(e, 'services', ROUTES.services);
              }
            }}
          >
            illustration commissions
          </a>
          ,{' '}
          <a
            href={`${SEO_SITE_ORIGIN}${ROUTES.workshops}`}
            className="text-[#37352f] underline decoration-[#37352f]/25 underline-offset-2 transition-colors hover:decoration-[#37352f]/60"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate(e, 'workshops', ROUTES.workshops);
              }
            }}
          >
            on-site and online workshops
          </a>
          . Read the{' '}
          <a
            href={`${SEO_SITE_ORIGIN}${ROUTES.blog}`}
            className="text-[#37352f] underline decoration-[#37352f]/25 underline-offset-2 transition-colors hover:decoration-[#37352f]/60"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate(e, 'blog', ROUTES.blog);
              }
            }}
          >
            blog
          </a>
          , learn more{' '}
          <a
            href={`${SEO_SITE_ORIGIN}${ROUTES.about}`}
            className="text-[#37352f] underline decoration-[#37352f]/25 underline-offset-2 transition-colors hover:decoration-[#37352f]/60"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate(e, 'about', ROUTES.about);
              }
            }}
          >
            about the studio
          </a>
          , or{' '}
          <a
            href={`${SEO_SITE_ORIGIN}${ROUTES.contact}`}
            className="text-[#37352f] underline decoration-[#37352f]/25 underline-offset-2 transition-colors hover:decoration-[#37352f]/60"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate(e, 'contact', ROUTES.contact);
              }
            }}
          >
            start a project
          </a>
          .
        </p>
      </section>

      <section className="mb-8 flex w-full max-w-xl flex-col items-center gap-3 px-2 text-center sm:mb-10" aria-label="Primary actions">
        <button
          type="button"
          onClick={() => setLeadModal('work-with-me')}
          className="inline-flex min-h-[48px] w-full max-w-sm items-center justify-center rounded-md bg-[#37352f] px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.18em] text-white shadow-lg shadow-[#37352f]/15 transition-transform hover:bg-black active:scale-[0.99] sm:w-auto sm:min-w-[220px]"
        >
          Work with me
        </button>
        <p className="max-w-md text-xs leading-relaxed text-[#37352f]/55">
          Covers, figures, lab sites, or workshops—pick a focus (optional), send a short note, and get a personal reply.
        </p>
      </section>

      <section className="mb-10 w-full max-w-xl px-2 text-center sm:mb-12" aria-label="Upcoming Blender workshop">
        <a
          href={workshopDetailHref('blender-workshop')}
          onClick={(e) => {
            if (navigate) {
              e.preventDefault();
              navigate(e, 'workshop-detail', workshopDetailHref('blender-workshop'));
            }
          }}
          className="inline-flex w-full flex-col items-center gap-1 rounded-xl border border-[#37352f]/12 bg-white/80 px-5 py-4 text-[#37352f] shadow-sm transition-colors hover:border-[#37352f]/25 hover:bg-white sm:px-6"
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#37352f]/45">Upcoming workshop</span>
          <span className="font-serif text-lg leading-snug sm:text-xl">Blender workshop</span>
          <span className="text-xs text-[#37352f]/55">Learn 3D illustration for science communication · Oct 22–24, 2026</span>
        </a>
      </section>

      {covers.length > 0 && (
        <section className="w-full max-w-7xl space-y-6 md:space-y-8" aria-labelledby="home-covers-heading">
          <h2 id="home-covers-heading" className="text-center font-serif text-xl tracking-tight text-[#37352f] sm:text-2xl md:text-3xl">
            Selected journal covers
          </h2>
          <div className="cover-marquee">
            <div className="cover-marquee-track">
              {[...firstRowFull, ...firstRowFull].map((cover, idx) => (
                <div key={`${cover.id}-${idx}`} className="cover-marquee-card">
                  <img
                    src={figureImageDisplayUrl(cover.cover_image_url, { width: 380, quality: 80 })}
                    alt={cover.title}
                    width={170}
                    height={230}
                    sizes="170px"
                    loading={idx < 2 ? 'eager' : 'lazy'}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="cover-marquee">
            <div className="cover-marquee-track cover-marquee-track-reverse">
              {[...secondRowFull, ...secondRowFull].map((cover, idx) => (
                <div key={`${cover.id}-reverse-${idx}`} className="cover-marquee-card">
                  <img
                    src={figureImageDisplayUrl(cover.cover_image_url, { width: 380, quality: 80 })}
                    alt={cover.title}
                    width={170}
                    height={230}
                    sizes="170px"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <HomeNewsSection items={newsItems} navigate={navigate} />

      <section className="mt-10 mb-8 flex w-full max-w-xl flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-5" aria-label="Portfolio and illustration requests">
        <a
          href={ROUTES.portfolioCovers}
          onClick={(e) => {
            if (navigate) {
              e.preventDefault();
              navigate(e, 'portfolio', ROUTES.portfolioCovers);
            }
          }}
          className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-[#37352f]/15 bg-white/80 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#37352f] shadow-sm transition-colors hover:border-[#37352f]/30 hover:bg-white sm:text-sm"
        >
          View all covers
        </a>
        <button
          type="button"
          onClick={() => setLeadModal('cover-art')}
          className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#37352f] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-md transition-colors hover:bg-black sm:text-sm"
        >
          Request illustration
        </button>
      </section>

      {brands.length > 0 && (
        <section className="mx-auto mt-10 w-full max-w-3xl border-t border-[#37352f]/10 px-2 pt-8 md:mt-12 md:pt-9">
          <h2 className="mb-5 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5c5a57]">
            Trusted by researchers and institutions
          </h2>
          <ul className="mx-auto flex max-w-2xl list-none flex-wrap items-end justify-center gap-x-5 gap-y-6 p-0 sm:gap-x-7 sm:gap-y-7">
            {visibleBrands.map((brand) => (
              <li key={brand.id} className="flex shrink-0">
                <a
                href={brand.website_url || '#'}
                target={brand.website_url ? '_blank' : undefined}
                rel={brand.website_url ? 'noopener noreferrer' : undefined}
                className="group flex w-[5.5rem] flex-col items-center gap-1.5 text-center sm:w-24"
                aria-label={
                  brand.website_url ? `${brand.name}, opens in a new tab` : brand.name
                }
              >
                {brand.logo_url ? (
                  <img
                    src={figureImageDisplayUrl(brand.logo_url, { width: 128, quality: 78 })}
                    alt=""
                    width={128}
                    height={48}
                    sizes="96px"
                    loading="lazy"
                    decoding="async"
                    className="h-8 w-auto max-w-full object-contain opacity-75 transition-opacity group-hover:opacity-100 sm:h-9"
                  />
                ) : null}
                <span className="line-clamp-2 px-0.5 font-serif text-[10px] leading-tight text-[#37352f]/85 transition-colors group-hover:text-[#37352f] sm:text-[11px]">
                  {brand.name}
                </span>
                </a>
              </li>
            ))}
          </ul>
          {brands.length > HOME_BRANDS_PREVIEW ? (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setBrandsExpanded((open) => !open)}
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#37352f]/60 underline decoration-[#37352f]/25 underline-offset-4 transition-colors hover:text-[#37352f] hover:decoration-[#37352f]/50"
                aria-expanded={brandsExpanded}
              >
                {brandsExpanded ? 'Show less' : `See more (${brands.length - HOME_BRANDS_PREVIEW} more)`}
              </button>
            </div>
          ) : null}
        </section>
      )}

      {leadModal ? <HomeLeadModal mode={leadModal} onClose={() => setLeadModal(null)} navigate={navigate} /> : null}
    </div>
  );
};

export default Home;
