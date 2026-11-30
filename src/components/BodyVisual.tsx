import type { BodyType, Media } from '@/lib/types';
import { MediaImage } from './MediaImage';
import { PlanetOrb } from './PlanetOrb';

/** Uses the uploaded image when present, otherwise a CSS illustration matching the body type. */
export function BodyVisual({ slug, media, size, priority, rounded = true, bodyType }: { slug: string; media: Media | null | undefined; size: number; priority?: boolean; rounded?: boolean; bodyType?: BodyType }) {
  if (media) {
    return (
      <div className={`overflow-hidden ${rounded ? 'rounded-full' : 'rounded-2xl'}`} style={{ width: size, height: size }}>
        <MediaImage media={media} sizes={`${size}px`} priority={priority} className="h-full w-full object-cover" />
      </div>
    );
  }
  return <PlanetOrb slug={slug} size={size} bodyType={bodyType} />;
}
