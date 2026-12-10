import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/api';
import type { SpacecraftDetail } from '@/lib/types';
import { pageMetadata, publisher } from '@/lib/seo';
import { plainText } from '@/lib/markdown';
import { absoluteUrl } from '@/lib/site';
import { SPACECRAFT_STATUS_LABEL, SPACECRAFT_TYPE_LABEL, date, num } from '@/lib/format';
import { Badge, Container, MissionStatusBadge, ProgressBar, SectionHeading } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Markdown } from '@/components/Markdown';
import { Attribution, MediaImage } from '@/components/MediaImage';
import { SpacecraftVisual } from '@/components/SpacecraftVisual';
import { SpacecraftCard } from '@/components/cards';
import { JsonLd } from '@/components/JsonLd';
import { slugParams } from '@/lib/static-params';

/** Prerender every published page at build time; new ones render on first visit (ISR). */
export function generateStaticParams() {
  return slugParams('/spacecraft');
}

type Props = { params: Promise<{ slug: string }> };
const getCraft = (slug: string) => apiGetOrNull<SpacecraftDetail>(`/spacecraft/${encodeURIComponent(slug)}`, ['spacecraft', `spacecraft:${slug}`]);

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const c = await getCraft(slug);
  if (!c) notFound();
  return pageMetadata({ title: c.seoTitle ?? `${c.name}: Mission, Facts and Specs`, description: c.seoDescription ?? c.shortDescription ?? plainText(c.descriptionMd), path: `/spacecraft/${c.slug}`, image: c.coverImage, type: 'article', modifiedTime: c.updatedAt });
}

const TONE = { active: 'green', planned: 'indigo', completed: 'sky', retired: 'slate', lost: 'red' } as const;

export default async function SpacecraftDetailPage({ params }: Props) {
  const { slug } = await params;
  const c = await getCraft(slug);
  if (!c) notFound();
  const facts: [string, string | null][] = [
    ['Type', SPACECRAFT_TYPE_LABEL[c.spacecraftType]],
    ['Operator', c.operator],
    ['Status', SPACECRAFT_STATUS_LABEL[c.missionStatus]],
    ['Launch', date(c.launchDate)],
    [c.missionStatus === 'lost' ? 'Contact lost' : 'Mission end', date(c.endDate)],
    ['Launch vehicle', c.launchVehicle],
    ['Mass', c.massKg ? `${num(c.massKg, 0)} kg` : null],
    ['Power', c.powerSource],
    ['Destination', c.destination],
  ];
  return (
    <article>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: c.seoTitle ?? c.name, description: c.seoDescription ?? c.shortDescription, url: absoluteUrl(`/spacecraft/${c.slug}`), mainEntityOfPage: absoluteUrl(`/spacecraft/${c.slug}`), dateModified: c.updatedAt, publisher: await publisher(), about: { '@type': 'Thing', name: c.name }, ...(c.coverImage && { image: c.coverImage.url }) }} />
      <header className="relative isolate overflow-hidden border-b border-line/60">
        {c.coverImage && (
          <div className="absolute inset-0 -z-10">
            <MediaImage media={c.coverImage} priority className="h-full w-full object-cover opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/80 to-bg/30" />
          </div>
        )}
        <Container className="grid items-center gap-8 py-6 md:grid-cols-[1.4fr_1fr] md:py-10">
          <div>
            <Breadcrumbs items={[{ label: 'Spacecraft', href: '/spacecraft' }, { label: c.name }]} />
            <div className="flex flex-wrap gap-2">
              <Badge color={TONE[c.missionStatus]}>{SPACECRAFT_STATUS_LABEL[c.missionStatus]}</Badge>
              <Badge color="indigo">{SPACECRAFT_TYPE_LABEL[c.spacecraftType]}</Badge>
            </div>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">{c.name}</h1>
            {c.operator && <p className="mt-3 text-muted">{c.operator}</p>}
            {c.shortDescription && <p className="mt-5 max-w-xl text-lg text-muted">{c.shortDescription}</p>}
          </div>
          {c.thumbnail ? (
            <div className="flex justify-center">
              {/* Round thumbnail, matching the celestial-body pages. */}
              <div className="h-[200px] w-[200px] overflow-hidden rounded-full shadow-[0_0_60px_rgba(56,189,248,0.25)] ring-1 ring-line/70">
                <MediaImage media={c.thumbnail} sizes="200px" priority className="h-full w-full object-cover" />
              </div>
            </div>
          ) : (
            <div className="mx-auto h-44 w-full max-w-sm">
              <SpacecraftVisual type={c.spacecraftType} />
            </div>
          )}
        </Container>
      </header>

      <Container className="grid gap-8 py-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-8">
          {c.descriptionMd && (
            <section>
              <h2 className="mb-4 font-display text-2xl font-semibold text-fg">Overview</h2>
              <Markdown source={c.descriptionMd} />
            </section>
          )}
          {c.specs?.length ? (
            <section>
              <h2 className="mb-4 font-display text-2xl font-semibold text-fg">Specifications</h2>
              <dl className="grid gap-3 sm:grid-cols-2">
                {c.specs.map((s) => (
                  <div key={s.label} className="rounded-xl border border-line/70 bg-surface/60 p-4">
                    <dt className="text-xs uppercase tracking-wider text-muted">{s.label}</dt>
                    <dd className="mt-1 font-medium text-fg">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
          {c.gallery.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-2xl font-semibold text-fg">Gallery</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {c.gallery.map((m) => (
                  <figure key={m.id} className="rounded-2xl border border-line/70 bg-surface/70 p-2">
                    <MediaImage media={m} sizes="(min-width:1024px) 400px, 100vw" className="aspect-[4/3] w-full rounded-xl object-cover" />
                    <div className="px-2 pb-1"><Attribution media={m} /></div>
                  </figure>
                ))}
              </div>
            </section>
          )}
          {c.interestingFacts?.length ? (
            <section className="rounded-2xl border border-line/70 bg-gradient-to-br from-surface to-elevated/50 p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-fg">Did you know?</h2>
              <ul className="mt-5 space-y-3">
                {c.interestingFacts.map((f) => (
                  <li key={f} className="flex gap-3 text-muted"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{f}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {c.related.length > 0 && (
            <section>
              <SectionHeading title={`More ${SPACECRAFT_TYPE_LABEL[c.spacecraftType].toLowerCase()}s`} action={{ label: 'All spacecraft', href: '/spacecraft' }} />
              <div className="grid gap-5 md:grid-cols-2">{c.related.map((r) => <SpacecraftCard key={r.id} craft={r} />)}</div>
            </section>
          )}
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl border border-line/70 bg-surface/80 p-6">
            <h2 className="font-display text-lg font-semibold text-fg">Key facts</h2>
            <dl className="mt-4 divide-y divide-line/60">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-medium text-fg">{v}</dd></div>
              ))}
            </dl>
            {c.scientificSources?.length ? (
              <div className="mt-5 border-t border-line/60 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Sources</h3>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {c.scientificSources.map((s) => (
                    <li key={s.title}>{s.url ? <a href={s.url} rel="noopener noreferrer" target="_blank" className="text-accent hover:text-fg">{s.title}</a> : s.title}{s.publisher && <span className="text-muted"> — {s.publisher}</span>}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
          {c.mission && (
            <section className="rounded-2xl border border-line/70 bg-surface/80 p-6">
              <h2 className="font-display text-lg font-semibold text-fg">Mission</h2>
              <Link href={`/missions/${c.mission.slug}`} className="mt-3 block font-medium text-fg hover:text-accent">{c.mission.title} →</Link>
              <div className="mt-3"><MissionStatusBadge status={c.mission.operationalStatus} /></div>
              <div className="mt-4"><ProgressBar value={c.mission.progressPercent} size="sm" label="Mission progress" /></div>
            </section>
          )}
          {c.coverImage && (
            <figure className="rounded-2xl border border-line/70 bg-surface/70 p-4 text-xs"><p className="font-medium text-fg">Cover image</p><Attribution media={c.coverImage} /></figure>
          )}
        </aside>
      </Container>
    </article>
  );
}
