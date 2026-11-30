/** Line-art rocket with exhaust glow (hero illustration for the Rocket Science library). */
export function RocketVisual({ size = 220 }: { size?: number }) {
  return (
    <svg viewBox="0 0 200 260" width={size * 0.77} height={size} role="img" aria-label="Rocket illustration">
      <defs>
        <linearGradient id="rk-body" x1="0" x2="1">
          <stop offset="0" stopColor="#cbd5e1" />
          <stop offset=".5" stopColor="#f8fafc" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
        <radialGradient id="rk-flame" cx="50%" cy="10%" r="90%">
          <stop offset="0" stopColor="#fff7ed" />
          <stop offset=".35" stopColor="#fbbf24" />
          <stop offset=".7" stopColor="rgba(249,115,22,0.55)" />
          <stop offset="1" stopColor="rgba(249,115,22,0)" />
        </radialGradient>
        <radialGradient id="rk-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="rgba(56,189,248,0.3)" />
          <stop offset="1" stopColor="rgba(56,189,248,0)" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="120" r="100" fill="url(#rk-glow)" />
      <ellipse cx="100" cy="222" rx="22" ry="38" fill="url(#rk-flame)" />
      <path d="M100 18 C124 42 132 80 132 120 L132 178 L68 178 L68 120 C68 80 76 42 100 18 Z" fill="url(#rk-body)" stroke="#7dd3fc" strokeWidth="1.5" />
      <path d="M68 140 L44 176 L44 196 L68 182 Z" fill="#3b82f6" stroke="#7dd3fc" strokeWidth="1.5" />
      <path d="M132 140 L156 176 L156 196 L132 182 Z" fill="#3b82f6" stroke="#7dd3fc" strokeWidth="1.5" />
      <rect x="80" y="178" width="40" height="10" rx="2" fill="#475569" />
      <circle cx="100" cy="92" r="13" fill="#0c4a6e" stroke="#7dd3fc" strokeWidth="3" />
      <circle cx="96" cy="88" r="4" fill="rgba(186,230,253,0.8)" />
      <path d="M100 18 C110 28 118 40 122 52 L78 52 C82 40 90 28 100 18 Z" fill="#818cf8" opacity=".85" />
    </svg>
  );
}
