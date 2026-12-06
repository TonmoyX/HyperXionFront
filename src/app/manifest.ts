import type { MetadataRoute } from 'next';
import { getSettings } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings();
  const name = s['site.identity']?.siteName ?? 'HyperXion';
  return {
    name,
    short_name: name,
    description: s['site.seo']?.defaultDescription ?? 'Planets, missions and space science explained.',
    start_url: '/',
    display: 'standalone',
    background_color: '#070B16',
    theme_color: '#070B16',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
