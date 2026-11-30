import type { Media, SpacecraftType } from '@/lib/types';
import { MediaImage } from './MediaImage';

/** Line-art spacecraft illustration (by type) used until a photo is uploaded. */
export function SpacecraftVisual({ type, media, className = '', priority }: { type: SpacecraftType; media?: Media | null; className?: string; priority?: boolean }) {
  if (media) return <MediaImage media={media} priority={priority} sizes="(min-width:1024px) 33vw, 100vw" className={`h-full w-full object-cover ${className}`} />;
  const stroke = '#7dd3fc';
  const panel = 'url(#panel)';
  return (
    <svg viewBox="0 0 240 160" className={`h-full w-full ${className}`} role="img" aria-label="Spacecraft illustration">
      <defs>
        <linearGradient id="panel" x1="0" x2="1">
          <stop offset="0" stopColor="#1e3a8a" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="rgba(56,189,248,0.35)" />
          <stop offset="1" stopColor="rgba(56,189,248,0)" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="80" r="78" fill="url(#glow)" />
      {type === 'space_telescope' ? (
        <g stroke={stroke} strokeWidth="1.5" fill="none">
          <polygon points="120,30 150,48 150,84 120,102 90,84 90,48" fill="rgba(234,179,8,0.85)" stroke="#fde68a" />
          <polygon points="120,48 135,57 135,75 120,84 105,75 105,57" fill="rgba(253,224,71,0.9)" stroke="#fef3c7" />
          <path d="M60 118 L180 118 L200 132 L40 132 Z" fill="rgba(129,140,248,0.35)" />
          <line x1="120" y1="102" x2="120" y2="118" />
        </g>
      ) : type === 'space_station' ? (
        <g stroke={stroke} strokeWidth="1.5">
          <line x1="30" y1="80" x2="210" y2="80" strokeWidth="3" />
          {[40, 70, 150, 180].map((x) => (
            <g key={x}>
              <rect x={x - 8} y="38" width="16" height="34" fill={panel} />
              <rect x={x - 8} y="88" width="16" height="34" fill={panel} />
            </g>
          ))}
          <rect x="100" y="68" width="40" height="24" rx="6" fill="#cbd5e1" />
          <rect x="112" y="92" width="16" height="22" rx="4" fill="#94a3b8" />
        </g>
      ) : type === 'rover' ? (
        <g stroke={stroke} strokeWidth="1.5">
          <rect x="70" y="70" width="100" height="30" rx="5" fill="#e2e8f0" />
          <line x1="150" y1="70" x2="160" y2="40" />
          <rect x="152" y="30" width="18" height="12" rx="2" fill="#94a3b8" />
          {[80, 120, 160].map((x) => (
            <circle key={x} cx={x} cy="114" r="11" fill="#334155" />
          ))}
          <line x1="70" y1="100" x2="170" y2="100" />
        </g>
      ) : (
        <g stroke={stroke} strokeWidth="1.5">
          <rect x="30" y="68" width="60" height="24" fill={panel} />
          <rect x="150" y="68" width="60" height="24" fill={panel} />
          <line x1="90" y1="80" x2="150" y2="80" />
          <rect x="104" y="62" width="32" height="36" rx="4" fill="#cbd5e1" />
          <path d="M100 62 Q120 22 140 62" fill="rgba(226,232,240,0.85)" />
          <line x1="120" y1="98" x2="120" y2="122" />
          <circle cx="120" cy="126" r="4" fill="#fbbf24" />
        </g>
      )}
    </svg>
  );
}
