import type { MetadataRoute } from 'next';
import { apiGet, safe } from '@/lib/api';
import { absoluteUrl } from '@/lib/site';

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await safe(apiGet<{ path: string; lastModified: string | null }[]>('/seo/sitemap', ['sitemap'], 600), []);
  const seen = new Set<string>();
  return entries
    .filter((e) => !seen.has(e.path) && seen.add(e.path))
    .map((e) => ({ url: absoluteUrl(e.path), ...(e.lastModified && { lastModified: new Date(e.lastModified) }) }));
}
