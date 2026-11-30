import type { BodyType } from '@/lib/types';

/**
 * Pure-CSS celestial illustrations used when no image has been uploaded yet,
 * so every section renders attractively from data alone.
 */
const PALETTES: Record<string, { base: string; glow: string; bands?: string; ring?: boolean }> = {
  sun: { base: 'radial-gradient(circle at 35% 35%, #fff7c2, #fbbf24 35%, #f97316 70%, #b45309)', glow: 'rgba(251,191,36,0.55)' },
  mercury: { base: 'radial-gradient(circle at 35% 30%, #d6d3d1, #a8a29e 45%, #57534e)', glow: 'rgba(168,162,158,0.25)' },
  venus: { base: 'radial-gradient(circle at 35% 30%, #fef3c7, #fcd34d 40%, #b45309)', glow: 'rgba(252,211,77,0.3)' },
  earth: { base: 'radial-gradient(circle at 35% 30%, #a5f3fc, #38bdf8 35%, #1d4ed8 65%, #14532d)', glow: 'rgba(56,189,248,0.35)' },
  mars: { base: 'radial-gradient(circle at 35% 30%, #fdba74, #ea580c 45%, #7c2d12)', glow: 'rgba(234,88,12,0.35)' },
  jupiter: { base: 'radial-gradient(circle at 35% 30%, #fde68a, #d97706 60%, #78350f)', bands: 'repeating-linear-gradient(170deg, rgba(255,255,255,0.0) 0 9%, rgba(120,53,15,0.35) 9% 13%, rgba(254,243,199,0.25) 13% 18%)', glow: 'rgba(217,119,6,0.3)' },
  saturn: { base: 'radial-gradient(circle at 35% 30%, #fef9c3, #eab308 55%, #854d0e)', bands: 'repeating-linear-gradient(175deg, transparent 0 10%, rgba(133,77,14,0.25) 10% 14%)', glow: 'rgba(234,179,8,0.3)', ring: true },
  uranus: { base: 'radial-gradient(circle at 35% 30%, #ecfeff, #67e8f9 45%, #0e7490)', glow: 'rgba(103,232,249,0.3)' },
  neptune: { base: 'radial-gradient(circle at 35% 30%, #bfdbfe, #3b82f6 45%, #1e3a8a)', glow: 'rgba(59,130,246,0.35)' },
  pluto: { base: 'radial-gradient(circle at 35% 30%, #fef3c7, #d6b98c 45%, #78603e)', glow: 'rgba(214,185,140,0.25)' },
  ceres: { base: 'radial-gradient(circle at 35% 30%, #e5e7eb, #9ca3af 50%, #374151)', glow: 'rgba(156,163,175,0.2)' },
  moon: { base: 'radial-gradient(circle at 35% 30%, #f5f5f4, #a8a29e 50%, #44403c)', glow: 'rgba(214,211,209,0.25)' },
  europa: { base: 'radial-gradient(circle at 35% 30%, #fffbeb, #e7d3b0 50%, #92785a)', glow: 'rgba(231,211,176,0.25)' },
  titan: { base: 'radial-gradient(circle at 35% 30%, #fed7aa, #f59e0b 50%, #92400e)', glow: 'rgba(245,158,11,0.3)' },
  ganymede: { base: 'radial-gradient(circle at 35% 30%, #e7e5e4, #8b8178 50%, #3f3a36)', glow: 'rgba(139,129,120,0.25)' },
};

/** Stars coloured by temperature / spectral class. */
const STAR_COLORS: Record<string, [string, string, string, string]> = {
  sirius: ['#ffffff', '#dbeafe', '#93c5fd', 'rgba(191,219,254,0.7)'],
  vega: ['#ffffff', '#e0f2fe', '#7dd3fc', 'rgba(186,230,253,0.7)'],
  rigel: ['#ffffff', '#bfdbfe', '#3b82f6', 'rgba(96,165,250,0.75)'],
  polaris: ['#fffbeb', '#fef3c7', '#fcd34d', 'rgba(253,230,138,0.6)'],
  betelgeuse: ['#fff1e6', '#fb923c', '#c2410c', 'rgba(249,115,22,0.6)'],
  'proxima-centauri': ['#ffe4e6', '#f87171', '#991b1b', 'rgba(248,113,113,0.55)'],
};

function hashPalette(slug: string) {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) % 360;
  return { base: `radial-gradient(circle at 35% 30%, hsl(${h} 80% 85%), hsl(${h} 60% 50%) 50%, hsl(${h} 50% 20%))`, glow: `hsla(${h},70%,60%,0.3)` };
}

function BlackHole({ size }: { size: number }) {
  return (
    <div className="relative" style={{ width: size, height: size }} aria-hidden>
      <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, transparent 38%, rgba(251,146,60,0.0) 39%, rgba(251,146,60,0.55) 44%, rgba(253,224,71,0.35) 50%, rgba(124,58,237,0.18) 62%, transparent 72%)', filter: 'blur(1px)' }} />
      <div
        className="absolute left-1/2 top-1/2 rounded-[50%]"
        style={{ width: size * 1.25, height: size * 0.32, transform: 'translate(-50%,-50%) rotate(-12deg)', background: 'radial-gradient(ellipse, rgba(254,240,138,0.9) 0%, rgba(251,146,60,0.75) 35%, rgba(190,24,93,0.35) 60%, transparent 72%)', filter: 'blur(1.5px)' }}
      />
      <div className="absolute left-1/2 top-1/2 rounded-full bg-black" style={{ width: size * 0.36, height: size * 0.36, transform: 'translate(-50%,-50%)', boxShadow: `0 0 ${size * 0.08}px ${size * 0.02}px rgba(253,186,116,0.9)` }} />
    </div>
  );
}

function Comet({ size }: { size: number }) {
  return (
    <div className="relative" style={{ width: size, height: size }} aria-hidden>
      <div className="absolute rounded-full" style={{ right: size * 0.55, top: size * 0.36, width: size * 0.9, height: size * 0.26, transform: 'rotate(-28deg)', transformOrigin: 'right center', background: 'linear-gradient(to left, rgba(186,230,253,0.85), rgba(125,211,252,0.35) 45%, transparent)', filter: 'blur(3px)' }} />
      <div className="absolute rounded-full" style={{ right: size * 0.55, top: size * 0.46, width: size * 0.7, height: size * 0.12, transform: 'rotate(-16deg)', transformOrigin: 'right center', background: 'linear-gradient(to left, rgba(253,230,138,0.7), transparent)', filter: 'blur(2px)' }} />
      <div className="absolute rounded-full" style={{ right: size * 0.3, top: size * 0.4, width: size * 0.3, height: size * 0.3, background: 'radial-gradient(circle at 35% 35%, #f8fafc, #cbd5e1 45%, #475569)', boxShadow: `0 0 ${size * 0.3}px ${size * 0.06}px rgba(186,230,253,0.65)` }} />
    </div>
  );
}

/** Spiral / elliptical / irregular galaxy illustration chosen by slug. */
function Galaxy({ size, slug }: { size: number; slug: string }) {
  const elliptical = slug.includes('messier-87') || slug.includes('elliptical');
  const irregular = slug.includes('magellanic');
  const tilt = slug.includes('sombrero') ? 74 : slug.includes('andromeda') ? 56 : slug.includes('milky') ? 48 : 30;
  const d = size * 1.35;
  if (elliptical)
    return (
      <div className="rounded-full" style={{ width: size, height: size * 0.8, background: 'radial-gradient(ellipse, #fff7ed 0%, #fde68a 12%, rgba(251,191,36,0.55) 32%, rgba(217,119,6,0.18) 55%, transparent 70%)', filter: 'blur(1px)' }} aria-hidden />
    );
  if (irregular)
    return (
      <div className="relative" style={{ width: size, height: size }} aria-hidden>
        {[[0.3, 0.35, 0.5], [0.55, 0.45, 0.42], [0.42, 0.6, 0.34], [0.62, 0.28, 0.26]].map(([x, y, r], i) => (
          <div key={i} className="absolute rounded-full" style={{ left: size * x - (size * r) / 2, top: size * y - (size * r) / 2, width: size * r, height: size * r, background: i === 1 ? 'radial-gradient(circle, rgba(244,114,182,0.75), transparent 65%)' : 'radial-gradient(circle, rgba(219,234,254,0.8), rgba(147,197,253,0.3) 45%, transparent 70%)', filter: 'blur(2px)' }} />
        ))}
      </div>
    );
  return (
    <div className="relative shrink-0" style={{ width: d, height: d, transform: `rotateX(${tilt}deg) rotateZ(-18deg)`, transformStyle: 'preserve-3d' }} aria-hidden>
      <div className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 0deg, rgba(147,197,253,0.0), rgba(165,210,255,0.85) 8%, rgba(147,197,253,0) 22%, rgba(196,181,253,0.0) 50%, rgba(206,190,255,0.85) 58%, rgba(196,181,253,0) 72%)', maskImage: 'radial-gradient(circle, black 18%, rgba(0,0,0,0.85) 45%, transparent 70%)', WebkitMaskImage: 'radial-gradient(circle, black 18%, rgba(0,0,0,0.85) 45%, transparent 70%)', filter: 'blur(1.5px)', transform: 'rotate(20deg)' }} />
      <div className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 90deg, rgba(56,189,248,0), rgba(56,189,248,0.55) 10%, rgba(56,189,248,0) 25%, rgba(129,140,248,0) 50%, rgba(129,140,248,0.55) 60%, rgba(129,140,248,0) 75%)', maskImage: 'radial-gradient(circle, black 10%, transparent 62%)', WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 62%)', filter: 'blur(3px)' }} />
      <div className="absolute rounded-full" style={{ left: '38%', top: '38%', width: '24%', height: '24%', background: 'radial-gradient(circle, #fffbeb, #fde68a 40%, rgba(251,191,36,0) 75%)', boxShadow: `0 0 ${d * 0.18}px ${d * 0.06}px rgba(253,230,138,0.7)` }} />
      {slug.includes('sombrero') && <div className="absolute left-0 right-0 top-1/2 h-[6%] -translate-y-1/2 rounded-full bg-black/70" />}
    </div>
  );
}

export function PlanetOrb({ slug, size = 120, className = '', bodyType }: { slug: string; size?: number; className?: string; bodyType?: BodyType }) {
  if (bodyType === 'black_hole') return <div className={`inline-block ${className}`}><BlackHole size={size} /></div>;
  if (bodyType === 'comet') return <div className={`inline-block ${className}`}><Comet size={size} /></div>;
  if (bodyType === 'galaxy') return <div className={`inline-flex items-center justify-center ${className}`} style={{ width: size, height: size, perspective: size * 4 }}><Galaxy size={size} slug={slug} /></div>;
  const star = STAR_COLORS[slug];
  const p = star
    ? { base: `radial-gradient(circle at 40% 40%, ${star[0]}, ${star[1]} 35%, ${star[2]} 75%)`, glow: star[3] }
    : PALETTES[slug] ?? (bodyType === 'star' ? { base: 'radial-gradient(circle at 40% 40%, #fff, #fde68a 40%, #f59e0b)', glow: 'rgba(253,230,138,0.6)' } : hashPalette(slug));
  const isStar = bodyType === 'star' || !!star;
  return (
    <div className={`relative inline-block ${className}`} style={{ width: size, height: size }} aria-hidden>
      {'ring' in p && p.ring && (
        <div
          className="absolute left-1/2 top-1/2 rounded-[50%] border-[3px] border-amber-200/50"
          style={{ width: size * 1.75, height: size * 0.5, transform: 'translate(-50%,-50%) rotate(-18deg)', boxShadow: '0 0 0 2px rgba(254,240,138,0.15)' }}
        />
      )}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'bands' in p && p.bands ? `${p.bands}, ${p.base}` : p.base,
          boxShadow: isStar ? `0 0 ${size * 0.5}px ${size * 0.12}px ${p.glow}` : `0 0 ${size * 0.4}px ${size * 0.05}px ${p.glow}, inset -${size * 0.12}px -${size * 0.1}px ${size * 0.25}px rgba(0,0,0,0.55)`,
        }}
      />
    </div>
  );
}
