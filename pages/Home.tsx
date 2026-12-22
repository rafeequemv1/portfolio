
import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../supabase/client';
import HomeLeadModal from '../components/HomeLeadModal';
import HomeNewsSection from '../components/HomeNewsSection';
import { Brand, JournalCover, NewsItem, View } from '../types';
import { ROUTES } from '../utils/routes';
import { SEO_SITE_ORIGIN } from '../utils/seo';
import { figureImageDisplayUrl } from '../utils/figureImageUrl';
import { mapNewsItemRow } from '../utils/newsItemMapper';

interface HomeProps {
  navigate?: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, view: View, path: string) => void;
}

const TEXT_LINK =
  'text-[#37352f] underline decoration-[#37352f]/25 underline-offset-4 transition-colors hover:decoration-[#37352f]/60';

const Home: React.FC<HomeProps> = ({ navigate }) => {
  const [covers, setCovers] = useState<JournalCover[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [leadModalOpen, setLeadModalOpen] = useState(false);

  useEffect(() => {
    const fetchCovers = async () => {
      const { data, error } = await supabase
        .from('journal_covers')
        .select('*')
        .not('cover_image_url', 'is', null)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(12);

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
        .limit(3);

      if (!error) {
        setNewsItems(((data || []) as Record<string, unknown>[]).map(mapNewsItemRow));
      }
    };

    fetchNews();
  }, []);

  // Repeat covers so the strip always fills wide screens before it loops.
  const coverRow = useMemo(() => {
    if (!covers.length) return [];
    const filled: JournalCover[] = [];
    while (filled.length < 12) filled.push(...covers);
    return filled.slice(0, 12);
  }, [covers]);

  const linkProps = (view: View, path: string) => ({
    href: `${SEO_SITE_ORIGIN}${path}`,
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (navigate) {
        e.preventDefault();
        navigate(e, view, path);
      }
    },
  });

  return (
    <div className="flex flex-grow flex-col items-center gap-20 px-4 pb-20 pt-20 text-center animate-fade-in-up sm:px-6 md:gap-28 md:pb-28 md:pt-32">
      <section className="flex max-w-xl flex-col items-center" aria-labelledby="home-hero-heading">
        <h1 id="home-hero-heading" className="font-serif text-4xl tracking-tight text-[#37352f] sm:text-5xl md:text-6xl">
          Rafeeque Mavoor
        </h1>
        <h2 className="mt-5 text-lg text-[#37352f] sm:text-xl">Scientific illustration for journals and labs</h2>
        <p className="mt-4 text-balance text-base leading-relaxed text-[#5c5a57]">
          I make{' '}
          <a {...linkProps('portfolio', ROUTES.portfolioCovers)} className={TEXT_LINK}>journal covers</a>,{' '}
          <a {...linkProps('portfolio', ROUTES.portfolioFigures)} className={TEXT_LINK}>research figures</a> and{' '}
          <a {...linkProps('portfolio', ROUTES.portfolioAbstracts)} className={TEXT_LINK}>graphical abstracts</a>, and teach{' '}
          <a {...linkProps('workshops', ROUTES.workshops)} className={TEXT_LINK}>workshops</a>.
        </p>
        <button
          type="button"
          onClick={() => setLeadModalOpen(true)}
          className="mt-10 inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#37352f] px-8 text-base font-medium text-white transition-colors hover:bg-black"
        >
          Work with me
        </button>
      </section>

      {coverRow.length > 0 && (
        <section className="w-full max-w-5xl" aria-labelledby="home-covers-heading">
          <h2 id="home-covers-heading" className="sr-only">Selected journal covers</h2>
          <div className="cover-marquee">
            <div className="cover-marquee-track">
              {[...coverRow, ...coverRow].map((cover, idx) => (
                <div key={`${cover.id}-${idx}`} className="cover-marquee-card">
                  <img
                    src={figureImageDisplayUrl(cover.cover_image_url, { width: 380, quality: 80 })}
                    alt={idx < covers.length ? cover.title : ''}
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
          <a {...linkProps('portfolio', ROUTES.portfolioCovers)} className={`mt-8 inline-block py-2 text-base ${TEXT_LINK}`}>
            View all covers
          </a>
        </section>
      )}

      <HomeNewsSection items={newsItems} navigate={navigate} />

      {brands.length > 0 && (
        <section className="w-full max-w-2xl" aria-labelledby="home-brands-heading">
          <h2 id="home-brands-heading" className="font-serif text-xl text-[#37352f]">
            Trusted by
          </h2>
          <ul className="mt-5 flex list-none flex-wrap justify-center gap-x-6 gap-y-1 p-0 text-sm text-[#5c5a57]">
            {brands.map((brand) => (
              <li key={brand.id}>
                {brand.website_url ? (
                  <a
                    href={brand.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${brand.name}, opens in a new tab`}
                    className="inline-block py-1.5 transition-colors hover:text-[#37352f]"
                  >
                    {brand.name}
                  </a>
                ) : (
                  <span className="inline-block py-1.5">{brand.name}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {leadModalOpen ? (
        <HomeLeadModal mode="work-with-me" onClose={() => setLeadModalOpen(false)} navigate={navigate} />
      ) : null}
    </div>
  );
};

export default Home;
