import { ImageResponse } from 'next/og';
import { getSettings } from '@/lib/seo';

export const alt = 'HyperXion: planets, missions and space science';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-dynamic';

/** Share card used whenever a page has no image of its own. */
export default async function OgImage() {
  const s = await getSettings();
  const name = s['site.identity']?.siteName ?? 'HyperXion';
  const tagline = s['site.identity']?.tagline ?? 'Space Exploration & Technology';
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', background: 'radial-gradient(circle at 75% 40%, #1e3a8a 0%, #070b16 60%)', color: '#e2e8f0', padding: 80, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ fontSize: 30, color: '#7dd3fc', letterSpacing: 4, textTransform: 'uppercase' }}>{tagline}</div>
          <div style={{ fontSize: 110, fontWeight: 700, marginTop: 12, color: '#ffffff' }}>{name}</div>
          <div style={{ fontSize: 36, marginTop: 20, color: '#94a3b8', maxWidth: 640 }}>Planets, moons, missions and the science behind them</div>
        </div>
        <div style={{ display: 'flex', width: 300, height: 300, borderRadius: 300, background: 'radial-gradient(circle at 38% 35%, #e0f2fe 0%, #38bdf8 55%, #6366f1 100%)', boxShadow: '0 0 120px #38bdf8' }} />
      </div>
    ),
    size,
  );
}
