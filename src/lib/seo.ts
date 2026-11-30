import 'server-only';
import type { Metadata } from 'next';
import { cache } from 'react';
import { apiGet, safe } from './api';
import type { Media, NavItem, SiteSettings } from './types';
import { absoluteUrl } from './site';

export const getSettings = cache(() => safe(apiGet<SiteSettings>('/site/settings', ['site']), {} as SiteSettings));
export const getNavigation = cache(() => safe(apiGet<{ header: NavItem[]; footer: NavItem[] }>('/navigation', ['navigation']), { header: [], footer: [] }));

/** Builds per-page metadata: title, description, canonical URL and Open Graph image. */
export async function pageMetadata(opts: { title?: string | null; description?: string | null; path: string; image?: Media | null; type?: 'website' | 'article' }): Promise<Metadata> {
  const s = await getSettings();
  const seo = s['site.seo'];
  const description = opts.description ?? seo?.defaultDescription ?? undefined;
  const image = opts.image ?? seo?.ogImage ?? null;
  const ogImage = image ? image.variants?.large?.url ?? image.variants?.medium?.url ?? image.url : undefined;
  return {
    title: opts.title ?? undefined,
    description,
    alternates: { canonical: absoluteUrl(opts.path) },
    openGraph: {
      title: opts.title ?? seo?.defaultTitle,
      description,
      url: absoluteUrl(opts.path),
      siteName: s['site.identity']?.siteName ?? 'HyperXion',
      type: opts.type ?? 'website',
      locale: 'en_GB',
      ...(ogImage && { images: [{ url: ogImage, alt: image?.altText ?? '' }] }),
    },
    twitter: { card: ogImage ? 'summary_large_image' : 'summary', ...(seo?.twitterHandle && { site: seo.twitterHandle }) },
  };
}
