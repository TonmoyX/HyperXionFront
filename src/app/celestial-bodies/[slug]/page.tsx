import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/api';
import type { BodyDetail } from '@/lib/types';
import { pageMetadata, publisher } from '@/lib/seo';
import { plainText } from '@/lib/markdown';
import { absoluteUrl } from '@/lib/site';
import { BODY_TYPE_LABEL, DIFFICULTY_LABEL, distanceKm, lightYears, num, period, solarMasses } from '@/lib/format';
import { Badge, Container, MissionStatusBadge, MissionTypeBadge, SectionHeading } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { BodyVisual } from '@/components/BodyVisual';
import { BodyCard } from '@/components/cards';
import { Markdown } from '@/components/Markdown';
import { Attribution, MediaImage } from '@/components/MediaImage';
import { JsonLd } from '@/components/JsonLd';
import { slugParams } from '@/lib/static-params';

/** Prerender every published page at build time; new ones render on first visit (ISR). */
export function generateStaticParams() {
  return slugParams('/celestial-bodies');
}

type Props = { params: Promise<{ slug: string }> };
const getBody = (slug: string) => apiGetOrNull<BodyDetail>(`/celestial-bodies/${encodeURIComponent(slug)}`, ['celestial-bodies', `celestial-bodies:${slug}`]);

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const b = await getBody(slug);
  if (!b) notFound();
  return pageMetadata({ title: b.seoTitle ?? `${b.name}: Facts, Data and Exploration`, description: b.seoDescription ?? b.shortDescription ?? plainText(b.descriptionMd), path: `/celestial-bodies/${b.slug}`, image: b.coverImage, type: 'article', modifiedTime: b.updatedAt });
}

export default async function BodyPage({ params }: Props) {
  const { slug } = await params;
  const b = await getBody(slug);
  if (!b) notFound();

  const temp = b.meanTemperatureC !== null ? `${num(b.meanTemperatureC, 0)} °C` : null;
  const rotation = b.rotationPeriodHours !== null ? `${num(Math.abs(Number(b.rotationPeriodHours)), 1)} hours${Number(b.rotationPeriodHours) < 0 ? ' (retrograde)' : ''}` : null;
  const massBoth = b.massKg ? `${solarMasses(b.massKg)} (${num(b.massKg)} kg)` : null;
  const deepSky = b.bodyType === 'black_hole' || (b.bodyType === 'star' && !b.isSolarSystem);
  let data: [string, string | null][];
  if (b.bodyType === 'galaxy') {
    data = [
      ['Classification', b.classification],
      ['Morphology', b.spectralType],
      ['Distance from Earth', b.distanceFromEarthLy ? lightYears(b.distanceFromEarthLy) : 'We are inside it'],
      ['Diameter', b.diameterLy ? `${num(b.diameterLy, 0)} light-years` : null],
      ['Constellation', b.constellation],
      ['Mass', massBoth],
    ];
  } else if (b.bodyType === 'black_hole') {
    data = [
      ['Classification', b.classification],
      ['Host galaxy', b.parent?.name ?? null],
      ['Mass', massBoth],
      ['Event horizon diameter', b.diameterKm ? `${num(b.diameterKm, 0)} km` : null],
      ['Distance from Earth', lightYears(b.distanceFromEarthLy)],
      ['Constellation', b.constellation],
      ['Companion orbit', b.orbitalPeriodDays ? period(b.orbitalPeriodDays) : null],
    ];
  } else if (b.bodyType === 'comet') {
    data = [
      ['Classification', b.classification],
      ['Nucleus diameter', b.diameterKm ? `~${num(b.diameterKm, 1)} km` : null],
      ['Orbital period', period(b.orbitalPeriodDays) ?? 'Long-period (thousands of years)'],
      ['Mean distance from the Sun', distanceKm(b.meanDistanceFromSunKm)],
    ];
  } else if (deepSky) {
    data = [
      ['Classification', b.classification],
      ['Spectral type', b.spectralType],
      ['Distance from Earth', lightYears(b.distanceFromEarthLy)],
      ['Constellation', b.constellation],
      ['Mass', massBoth],
      ['Diameter', b.diameterKm ? `${num(b.diameterKm, 0)} km` : null],
      ['Surface temperature', temp],
      ['Rotation period', rotation],
    ];
  } else {
    data = [
      ['Diameter', b.diameterKm ? `${num(b.diameterKm, 1)} km` : null],
      ['Mass', b.massKg ? `${num(b.massKg)} kg` : null],
      [b.parent ? `Mean distance from ${b.parent.name}` : 'Mean distance from the Sun', b.parent ? (b.meanDistanceFromParentKm ? `${num(b.meanDistanceFromParentKm, 0)} km` : null) : distanceKm(b.meanDistanceFromSunKm)],
      [b.parent ? 'Orbital period' : 'Orbital period (year)', b.orbitalPeriodDays ? `${num(b.orbitalPeriodDays, 2)} Earth days` : null],
      ['Rotation period', rotation],
      ['Surface gravity', b.gravityMS2 ? `${num(b.gravityMS2, 3)} m/s²` : null],
      ['Mean temperature', temp],
      ['Known moons', b.numberOfMoons !== null && b.bodyType !== 'moon' ? String(b.numberOfMoons) : null],
    ];
  }
  const category =
    b.bodyType === 'galaxy' ? { label: 'Galaxies', href: '/galaxies' } : b.bodyType === 'black_hole' ? { label: 'Black Holes', href: '/black-holes' } : b.bodyType === 'comet' ? { label: 'Comets', href: '/comets' } : deepSky ? { label: 'Stars', href: '/stars' } : { label: 'Solar System', href: '/solar-system' };
  const rows = data.filter(([, v]) => v);

  return (
    <article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: b.seoTitle ?? b.name,
          description: b.seoDescription ?? b.shortDescription,
          mainEntityOfPage: absoluteUrl(`/celestial-bodies/${b.slug}`),
          publisher: await publisher(),
          url: absoluteUrl(`/celestial-bodies/${b.slug}`),
          dateModified: b.updatedAt,
          ...(b.coverImage && { image: b.coverImage.url }),
          about: { '@type': 'Thing', name: b.name },
        }}
      />
      <header className="relative isolate overflow-hidden border-b border-line/60">
        {b.coverImage && (
          <div className="absolute inset-0 -z-10">
            <MediaImage media={b.coverImage} priority className="h-full w-full object-cover opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/80 to-bg/30" />
          </div>
        )}
        <Container className="grid items-center gap-8 py-6 md:grid-cols-[1.4fr_1fr] md:py-10">
          <div>
            <Breadcrumbs items={[category, ...(b.parent ? [{ label: b.parent.name, href: `/celestial-bodies/${b.parent.slug}` }] : []), { label: b.name }]} />
            <div className="flex flex-wrap items-center gap-2">
              <Badge color={b.bodyType === 'star' ? 'amber' : b.bodyType === 'black_hole' ? 'red' : b.bodyType === 'comet' ? 'sky' : b.bodyType === 'galaxy' ? 'green' : 'indigo'}>{BODY_TYPE_LABEL[b.bodyType]}</Badge>
              {b.classification && <span className="text-sm text-muted">{b.classification}</span>}
            </div>
            <h1 className="mt-4 font-display text-5xl font-semibold tracking-tight text-fg sm:text-6xl">{b.name}</h1>
            {b.shortDescription && <p className="mt-5 max-w-xl text-lg text-muted">{b.shortDescription}</p>}
          </div>
          <div className="flex justify-center">
            <BodyVisual slug={b.slug} media={b.thumbnail} size={200} priority bodyType={b.bodyType} />
          </div>
        </Container>
      </header>

      <Container className="grid gap-8 py-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-8">
          {b.descriptionMd && (
            <section aria-labelledby="overview">
              <h2 id="overview" className="mb-4 font-display text-2xl font-semibold text-fg">Overview</h2>
              <Markdown source={b.descriptionMd} />
            </section>
          )}

          {(b.atmosphereSummary || b.compositionSummary) && (
            <section className="grid gap-4 sm:grid-cols-2">
              {b.atmosphereSummary && (
                <div className="rounded-2xl border border-line/70 bg-surface/70 p-6">
                  <h2 className="font-display font-semibold text-fg">Atmosphere</h2>
                  <p className="mt-2 text-sm text-muted">{b.atmosphereSummary}</p>
                </div>
              )}
              {b.compositionSummary && (
                <div className="rounded-2xl border border-line/70 bg-surface/70 p-6">
                  <h2 className="font-display font-semibold text-fg">Composition</h2>
                  <p className="mt-2 text-sm text-muted">{b.compositionSummary}</p>
                </div>
              )}
            </section>
          )}

          {b.gallery.length > 0 && (
            <section aria-labelledby="gallery">
              <h2 id="gallery" className="mb-4 font-display text-2xl font-semibold text-fg">Gallery</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {b.gallery.map((m) => (
                  <figure key={m.id} className="overflow-hidden rounded-2xl border border-line/70 bg-surface/70 p-2">
                    <MediaImage media={m} sizes="(min-width:1024px) 400px, 100vw" className="aspect-[4/3] w-full rounded-xl object-cover" />
                    <div className="px-2 pb-1">
                      <Attribution media={m} />
                    </div>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {(b.interestingFacts?.length || b.discoveryInformation) && (
            <section aria-labelledby="facts" className="rounded-2xl border border-line/70 bg-gradient-to-br from-surface to-elevated/50 p-6 sm:p-8">
              <h2 id="facts" className="font-display text-2xl font-semibold text-fg">Did you know?</h2>
              {b.interestingFacts?.length ? (
                <ul className="mt-5 space-y-3">
                  {b.interestingFacts.map((f) => (
                    <li key={f} className="flex gap-3 text-muted">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {f}
                    </li>
                  ))}
                </ul>
              ) : null}
              {b.discoveryInformation && (
                <p className="mt-6 border-t border-line/60 pt-5 text-sm text-muted">
                  <span className="font-semibold text-fg">Discovery: </span>
                  {b.discoveryInformation}
                </p>
              )}
            </section>
          )}

          {b.children.length > 0 && (
            <section>
              <SectionHeading title={b.bodyType === 'galaxy' ? `Inside the ${b.name}` : b.bodyType === 'star' ? `Orbiting ${b.name}` : `Moons of ${b.name}`} />
              <div className="grid gap-5 sm:grid-cols-2">
                {b.children.map((c) => (
                  <BodyCard key={c.id} body={c} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {rows.length > 0 && (
            <section aria-labelledby="data" className="rounded-2xl border border-line/70 bg-surface/80 p-6">
              <h2 id="data" className="font-display text-lg font-semibold text-fg">Scientific data</h2>
              <dl className="mt-4 divide-y divide-line/60">
                {rows.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-medium text-fg tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              {b.scientificSources?.length ? (
                <div className="mt-5 border-t border-line/60 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Sources</h3>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {b.scientificSources.map((s) => (
                      <li key={s.title}>
                        {s.url ? (
                          <a href={s.url} rel="noopener noreferrer" target="_blank" className="text-accent hover:text-fg">
                            {s.title}
                          </a>
                        ) : (
                          <span className="text-fg">{s.title}</span>
                        )}
                        {s.publisher && <span className="text-muted"> — {s.publisher}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          )}
          {b.coverImage && (
            <figure className="rounded-2xl border border-line/70 bg-surface/70 p-4 text-xs">
              <p className="font-medium text-fg">Cover image</p>
              <Attribution media={b.coverImage} />
            </figure>
          )}

          {(b.related.missions.length > 0 || b.related.articles.length > 0 || b.related.quizzes.length > 0) && (
            <section className="rounded-2xl border border-line/70 bg-surface/70 p-6">
              <h2 className="font-display text-lg font-semibold text-fg">Related</h2>
              {b.related.missions.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Missions</h3>
                  <ul className="mt-2 space-y-3">
                    {b.related.missions.map((m) => (
                      <li key={m.slug}>
                        <Link href={`/missions/${m.slug}`} className="font-medium text-fg hover:text-accent">
                          {m.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <MissionStatusBadge status={m.operationalStatus} />
                          <MissionTypeBadge type={m.missionType} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {b.related.articles.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Articles</h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {b.related.articles.map((a) => (
                      <li key={a.slug}>
                        <Link href={`/articles/${a.slug}`} className="text-fg hover:text-accent">
                          {a.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {b.related.quizzes.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Quizzes</h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {b.related.quizzes.map((q) => (
                      <li key={q.slug}>
                        <Link href={`/quiz/${q.slug}`} className="text-fg hover:text-accent">
                          {q.title}
                        </Link>{' '}
                        <span className="text-xs text-muted">· {DIFFICULTY_LABEL[q.difficulty]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </aside>
      </Container>
    </article>
  );
}
