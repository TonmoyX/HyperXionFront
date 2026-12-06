import type { MetadataRoute } from 'next';
import { apiGet, safe } from '@/lib/api';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** Rough crawl hints: hubs change often, detail pages less so. */
function hints(path: string): Pick<MetadataRoute.Sitemap[number], 'changeFrequency' | 'priority'> {
  if (path === '/') return { changeFrequency: 'daily', priority: 1 };
  const depth = path.split('/').filter(Boolean).length;
  if (depth === 1) return { changeFrequency: 'weekly', priority: 0.8 };
  if (/\/(updates|roadmap)$/.test(path)) return { changeFrequency: 'weekly', priority: 0.5 };
  return { changeFrequency: 'monthly', priority: 0.7 };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await safe(apiGet<{ path: string; lastModified: string | null }[]>('/seo/sitemap', ['sitemap'], 600), []);
  const seen = new Set<string>();
  return entries
    .filter((e) => !seen.has(e.path) && seen.add(e.path))
    .map((e) => ({ url: absoluteUrl(e.path), ...(e.lastModified && { lastModified: new Date(e.lastModified) }), ...hints(e.path) }));
}
