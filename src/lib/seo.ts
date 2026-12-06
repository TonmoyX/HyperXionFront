import 'server-only';
import type { Metadata } from 'next';
import { cache } from 'react';
import { apiGet, safe } from './api';
import type { Media, NavItem, SiteSettings } from './types';
import { absoluteUrl } from './site';

export const getSettings = cache(() => safe(apiGet<SiteSettings>('/site/settings', ['site']), {} as SiteSettings));
export const getNavigation = cache(() => safe(apiGet<{ header: NavItem[]; footer: NavItem[] }>('/navigation', ['navigation']), { header: [], footer: [] }));

/**
 * Search results cut descriptions at roughly 155–160 characters. Long text is trimmed at a word
 * boundary so the snippet ends cleanly instead of mid-word.
 */
export function clampDescription(text: string | null | undefined, max = 158): string | undefined {
  if (!text) return undefined;
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.–-]+$/, '')}…`;
}

type PageMetaOpts = {
  title?: string | null;
  description?: string | null;
  path: string;
  image?: Media | null;
  type?: 'website' | 'article';
  publishedTime?: string | null;
  modifiedTime?: string | null;
  /** Filtered or paginated listings: keep them crawlable but out of the index. */
  noindex?: boolean;
};

/** Builds per-page metadata: title, description, canonical URL and Open Graph image. */
export async function pageMetadata(opts: PageMetaOpts): Promise<Metadata> {
  const s = await getSettings();
  const seo = s['site.seo'];
  const description = clampDescription(opts.description ?? seo?.defaultDescription);
  const image = opts.image ?? seo?.ogImage ?? null;
  // Pages without their own picture fall back to the generated /opengraph-image card.
  const ogImage = image ? image.variants?.large?.url ?? image.variants?.medium?.url ?? image.url : undefined;
  const isArticle = opts.type === 'article';
  // Google shows roughly 60 characters. Long, keyword-rich titles skip the " · Site" suffix.
  const suffixed = (seo?.titleTemplate ?? '%s · HyperXion').replace('%s', opts.title ?? '');
  const title = opts.title ? (suffixed.length > 65 ? { absolute: opts.title } : opts.title) : undefined;
  return {
    // Leave the key out entirely when there is no title, so the layout's default title applies.
    ...(title && { title }),
    description,
    alternates: { canonical: absoluteUrl(opts.path) },
    ...(opts.noindex && { robots: { index: false, follow: true } }),
    openGraph: {
      title: opts.title ?? seo?.defaultTitle,
      description,
      url: absoluteUrl(opts.path),
      siteName: s['site.identity']?.siteName ?? 'HyperXion',
      type: isArticle ? 'article' : 'website',
      locale: 'en_GB',
      ...(isArticle && opts.publishedTime && { publishedTime: opts.publishedTime }),
      ...(isArticle && opts.modifiedTime && { modifiedTime: opts.modifiedTime }),
      images: [ogImage ? { url: ogImage, alt: image?.altText ?? opts.title ?? '' } : { url: absoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: opts.title ?? seo?.defaultTitle ?? '' }],
    },
    twitter: { card: 'summary_large_image', ...(seo?.twitterHandle && { site: seo.twitterHandle }) },
  };
}

/** Title and description from the CMS page with the same slug, falling back to built-in copy. */
export async function landingMetadata(slug: string, path: string, fallback: { title: string; description: string }, getPage: (slug: string) => Promise<{ seoTitle: string | null; seoDescription: string | null } | null>, opts: { noindex?: boolean } = {}) {
  const page = await safe(getPage(slug), null);
  return pageMetadata({ title: page?.seoTitle || fallback.title, description: page?.seoDescription || fallback.description, path, noindex: opts.noindex });
}

/** Publisher block shared by Article-type structured data. */
export async function publisher() {
  const s = await getSettings();
  return { '@type': 'Organization', name: s['site.identity']?.siteName ?? 'HyperXion', url: absoluteUrl('/'), logo: { '@type': 'ImageObject', url: absoluteUrl('/icon.svg') } };
}
