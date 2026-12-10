import type { Media } from '@/lib/types';

/**
 * Largest CSS width `sizes` can ask for, or null when it depends on the viewport (vw, calc...).
 * "88px" → 88, "(min-width: 768px) 300px, 160px" → 300.
 */
function maxFixedWidth(sizes: string): number | null {
  const parts = sizes.split(',').map((p) => p.trim().split(/\s+/).pop() ?? '');
  let max = 0;
  for (const p of parts) {
    const m = /^(\d+(?:\.\d+)?)px$/.exec(p);
    if (!m) return null;
    max = Math.max(max, Number(m[1]));
  }
  return max || null;
}

/**
 * Responsive image from processed renditions: AVIF + WebP srcsets, explicit dimensions to avoid
 * layout shift, lazy-loaded unless `priority`.
 *
 * There is only one AVIF rendition (1280 px). For small fixed-size images (thumbnails, avatars)
 * it is far heavier than the 320/640 px WebP, so the AVIF source is left out there.
 */
export function MediaImage({ media, sizes = '100vw', className = '', priority = false, alt }: { media: Media; sizes?: string; className?: string; priority?: boolean; alt?: string }) {
  const v = media.variants ?? {};
  const webp = ['thumb', 'small', 'medium', 'large'].map((k) => v[k]).filter(Boolean);
  const srcSet = webp.map((x) => `${x.url} ${x.width}w`).join(', ');
  const fixed = maxFixedWidth(sizes);
  // Up to 2× DPR, a 640 px WebP covers anything 320 CSS px or smaller.
  const avif = fixed !== null && fixed <= 320 ? undefined : v.medium_avif;
  const fallback = v.large ?? v.medium ?? v.small ?? media;
  const width = media.width ?? fallback.width ?? undefined;
  const height = media.height ?? fallback.height ?? undefined;
  return (
    <picture>
      {avif && <source type="image/avif" srcSet={`${avif.url} ${avif.width}w`} sizes={sizes} />}
      {srcSet && <source type="image/webp" srcSet={srcSet} sizes={sizes} />}
      <img
        src={fallback.url}
        alt={alt ?? media.altText ?? ''}
        width={width ?? undefined}
        height={height ?? undefined}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={className}
      />
    </picture>
  );
}

export function Attribution({ media }: { media: Pick<Media, 'caption' | 'credit' | 'license' | 'sourceUrl'> }) {
  if (!media.caption && !media.credit && !media.license) return null;
  return (
    <figcaption className="mt-2 text-xs text-muted">
      {media.caption && <span className="text-fg/80">{media.caption} </span>}
      {(media.credit || media.license) && (
        <span>
          {media.credit && <>Credit: {media.sourceUrl ? <a className="underline underline-offset-2 hover:text-fg" href={media.sourceUrl} rel="noopener noreferrer" target="_blank">{media.credit}</a> : media.credit}</>}
          {media.credit && media.license && ' · '}
          {media.license && <>License: {media.license}</>}
        </span>
      )}
    </figcaption>
  );
}
