import Link from 'next/link';
import { apiGet, safe } from '@/lib/api';
import type { SolarSystem } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { distanceKm, num } from '@/lib/format';
import { BodyCard } from '@/components/cards';
import { BodyVisual } from '@/components/BodyVisual';
import { Container, EmptyState, PageHeader, SectionHeading } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { RoundImage } from '@/components/RoundImage';
import { getCmsPage, heroOf } from '@/components/cms/CmsPageView';
import type { Media } from '@/lib/types';

export const generateMetadata = () =>
  landingMetadata('solar-system', '/solar-system', { title: 'The Solar System: Planets, Moons and Dwarf Planets', description: 'A guide to the Sun, all eight planets, the dwarf planets and the moons worth knowing, with sizes, temperatures, distances and what makes each world odd.' }, getCmsPage);

export default async function SolarSystemPage() {
  const [data, page] = await Promise.all([safe(apiGet<SolarSystem>('/solar-system', ['celestial-bodies']), null), safe(getCmsPage('solar-system'), null)]);
  // Heading and round picture are editable in the Control Center (Pages Manager → “solar-system”).
  const hero = heroOf(page);
  const heroImage = (hero?.image as Media | null | undefined) ?? null;
  if (!data) return <Container className="py-12"><EmptyState title="The Solar System is temporarily unavailable" message="Please try again in a moment." /></Container>;
  const { star, planets, dwarfPlanets, counts } = data;
  return (
    <>
      <PageHeader
        eyebrow={hero?.eyebrow ?? 'Solar System'}
        title={hero?.title ?? 'Our cosmic neighbourhood'}
        subtitle={hero?.subtitle ?? 'One star, eight planets and a lot of smaller worlds. Pick any of them to see the numbers and the story behind it.'}
        art={heroImage ? <RoundImage media={heroImage} size={200} priority /> : undefined}
      >
        <dl className="mt-6 flex flex-wrap gap-8 text-sm">
          {(['planet', 'dwarf_planet', 'moon'] as const).map((t) => (
            <div key={t}>
              <dt className="text-muted">{t === 'planet' ? 'Planets' : t === 'dwarf_planet' ? 'Dwarf planets' : 'Moons catalogued'}</dt>
              <dd className="font-display text-2xl font-semibold text-fg">{counts[t] ?? 0}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      {/* Orbital overview: bodies ordered by distance from the Sun (not to scale) */}
      <section className="overflow-x-auto border-b border-line/50 py-8" aria-label="Planets in order from the Sun">
        <Container>
          <Breadcrumbs items={[{ label: 'Solar System' }]} />
          <ol className="flex min-w-max items-end gap-8 pb-4">
            {star && (
              <li>
                <Link href={`/celestial-bodies/${star.slug}`} className="group flex flex-col items-center gap-3">
                  <BodyVisual slug={star.slug} media={star.thumbnail} size={120} />
                  <span className="text-sm font-medium text-fg group-hover:text-accent">{star.name}</span>
                </Link>
              </li>
            )}
            {planets.map((p) => {
              const d = Number(p.diameterKm ?? 10000);
              const size = Math.round(Math.max(28, Math.min(96, Math.sqrt(d) * 0.28)));
              return (
                <li key={p.id}>
                  <Link href={`/celestial-bodies/${p.slug}`} className="group flex flex-col items-center gap-3">
                    <div className="flex h-28 items-end transition-transform group-hover:-translate-y-1">
                      <BodyVisual slug={p.slug} media={p.thumbnail} size={size} />
                    </div>
                    <span className="text-sm font-medium text-fg group-hover:text-accent">{p.name}</span>
                    <span className="text-xs text-muted">{distanceKm(p.meanDistanceFromSunKm)}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <p className="text-xs text-muted">Sizes are relative but not to scale; distances shown are mean distances from the Sun.</p>
        </Container>
      </section>

      <section className="py-8">
        <Container>
          <SectionHeading title="Planets" subtitle="Four rocky worlds close to the Sun, then four giants further out." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {planets.map((p) => (
              <BodyCard key={p.id} body={p} />
            ))}
          </div>
        </Container>
      </section>

      {star && (
        <section className="py-6">
          <Container>
            <SectionHeading title="The star" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <BodyCard body={star} />
            </div>
          </Container>
        </section>
      )}

      {dwarfPlanets.length > 0 && (
        <section className="py-8">
          <Container>
            <SectionHeading title="Dwarf planets" subtitle="Big enough to pull themselves round, not big enough to clear their orbits. Pluto is the famous one." />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {dwarfPlanets.map((p) => (
                <BodyCard key={p.id} body={p} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="py-6">
        <Container>
          <p className="text-sm text-muted">
            Largest planet by diameter: <span className="text-fg">{[...planets].sort((a, b) => Number(b.diameterKm) - Number(a.diameterKm))[0]?.name}</span> ({num([...planets].sort((a, b) => Number(b.diameterKm) - Number(a.diameterKm))[0]?.diameterKm, 0)} km).
          </p>
        </Container>
      </section>
    </>
  );
}
