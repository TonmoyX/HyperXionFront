import type { Media } from '@/lib/types';
import { MediaImage } from './MediaImage';

/** Circular picture uploaded in the Control Center (hero "Side image"). */
export function RoundImage({ media, size, priority }: { media: Media; size: number; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-full shadow-[0_0_60px_rgba(56,189,248,0.25)] ring-1 ring-line/70" style={{ width: size, height: size }}>
      <MediaImage media={media} sizes={`${size}px`} priority={priority} className="h-full w-full object-cover" />
    </div>
  );
}
