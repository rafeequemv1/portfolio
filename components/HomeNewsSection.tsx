import React from 'react';
import type { NewsItem, View } from '../types';
import { formatNewsDate, resolveNewsLink } from '../utils/newsLinks';
import { SEO_SITE_ORIGIN } from '../utils/seo';

interface HomeNewsSectionProps {
  items: NewsItem[];
  navigate?: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, view: View, path: string) => void;
}

const HomeNewsSection: React.FC<HomeNewsSectionProps> = ({ items, navigate }) => {
  if (!items.length) return null;

  return (
    <section id="home-news" className="w-full max-w-xl text-center" aria-labelledby="home-news-heading">
      <h2 id="home-news-heading" className="font-serif text-xl text-[#37352f]">
        News
      </h2>
      <ul className="mt-5 list-none space-y-3 p-0">
        {items.map((item) => {
          const link = resolveNewsLink(item);
          const href = link.external ? link.path : `${SEO_SITE_ORIGIN}${link.path}`;
          return (
            <li key={item.id}>
              <a
                href={href}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (!link.external && navigate) {
                    e.preventDefault();
                    navigate(e, link.view, link.path);
                  }
                }}
                className="group block py-1"
              >
                <span className="block text-base leading-snug text-[#37352f] underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-[#37352f]/40">
                  {item.title}
                </span>
                <span className="mt-1 block text-sm text-[#5c5a57]">{formatNewsDate(item.publishedAt)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default HomeNewsSection;
