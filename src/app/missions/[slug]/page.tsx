import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pageMetadata, publisher } from '@/lib/seo';
import { plainText } from '@/lib/markdown';
import { absoluteUrl } from '@/lib/site';
import { MISSION_TYPE_NOTE, date } from '@/lib/format';
import { ButtonLink, Container, MissionStatusBadge, MissionTypeBadge, Notice, ProgressBar, SectionHeading, EmptyState } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Markdown } from '@/components/Markdown';
import { Attribution, MediaImage } from '@/components/MediaImage';
import { MilestoneList, RoadmapList, UpdatesTimeline } from '@/components/timeline';
import { JsonLd } from '@/components/JsonLd';
import { getMission } from './data';
import { slugParams } from '@/lib/static-params';

/** Prerender every published page at build time; new ones render on first visit (ISR). */
export function generateStaticParams() {
  return slugParams('/missions');
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const m = await getMission(slug);
  if (!m) notFound();
  return pageMetadata({ title: m.seoTitle ?? m.title, description: m.seoDescription ?? m.summary ?? plainText(m.descriptionMd), path: `/missions/${m.slug}`, image: m.coverImage, type: 'article', modifiedTime: m.updatedAt });
}

export default async function MissionPage({ params }: Props) {
  const { slug } = await params;
  const m = await getMission(slug);
  if (!m) notFound();
  const dates: [string, string | null][] = [
    ['Planned start', date(m.plannedStartDate)],
    ['Launch', date(m.launchDate)],
    ['Target completion', date(m.targetCompletionDate)],
    ['Completed', date(m.completionDate)],
  ];

  return (
    <article>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: m.seoTitle ?? m.title, description: m.seoDescription ?? m.summary, url: absoluteUrl(`/missions/${m.slug}`), mainEntityOfPage: absoluteUrl(`/missions/${m.slug}`), dateModified: m.updatedAt, publisher: await publisher(), about: { '@type': 'Thing', name: m.title, ...(m.organization && { provider: { '@type': 'Organization', name: m.organization } }) }, ...(m.coverImage && { image: m.coverImage.url }) }} />
      <header className="relative isolate overflow-hidden border-b border-line/60">
        {m.coverImage && (
          <div className="absolute inset-0 -z-10">
            <MediaImage media={m.coverImage} priority className="h-full w-full object-cover opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/80 to-bg/30" />
          </div>
        )}
        <Container className="py-6 md:py-10">
          <Breadcrumbs items={[{ label: 'Missions', href: '/missions' }, { label: m.title }]} />
          <div className="flex flex-wrap gap-2">
            <MissionStatusBadge status={m.operationalStatus} />
            <MissionTypeBadge type={m.missionType} />
            <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-muted">{m.missionCode}</span>
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">{m.title}</h1>
          <p className="mt-3 text-muted">{[m.organization, m.destination && `Destination: ${m.destination}`, m.category].filter(Boolean).join(' · ')}</p>
          {m.summary && <p className="mt-5 max-w-2xl text-lg text-muted">{m.summary}</p>}
          <div className="mt-6 max-w-md">
            <ProgressBar value={m.progressPercent} label="Mission progress" />
          </div>
        </Container>
      </header>

      <Container className="grid gap-8 py-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-8">
          <Notice tone={m.missionType === 'real_world' || m.missionType === 'historical' ? 'sky' : 'indigo'}>{MISSION_TYPE_NOTE[m.missionType]}</Notice>

          {m.objectives?.length ? (
            <section aria-labelledby="objectives">
              <h2 id="objectives" className="font-display text-2xl font-semibold text-fg">Objectives</h2>
              <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                {m.objectives.map((o, i) => (
                  <li key={o} className="flex gap-3 rounded-xl border border-line/70 bg-surface/60 p-4 text-sm text-muted">
                    <span className="font-display font-semibold text-accent">{String(i + 1).padStart(2, '0')}</span>
                    {o}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {m.descriptionMd && (
            <section aria-labelledby="about">
              <h2 id="about" className="mb-4 font-display text-2xl font-semibold text-fg">About the mission</h2>
              <Markdown source={m.descriptionMd} />
            </section>
          )}

          {m.gallery.length > 0 && (
            <section aria-labelledby="gallery">
              <h2 id="gallery" className="mb-4 font-display text-2xl font-semibold text-fg">Gallery</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {m.gallery.map((g) => (
                  <figure key={g.id} className="rounded-2xl border border-line/70 bg-surface/70 p-2">
                    <MediaImage media={g} sizes="(min-width:1024px) 400px, 100vw" className="aspect-[4/3] w-full rounded-xl object-cover" />
                    <div className="px-2 pb-1">
                      <Attribution media={g} />
                    </div>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="updates">
            <SectionHeading title="Mission updates" action={m.latestUpdates.length ? { label: 'All updates', href: `/missions/${m.slug}/updates` } : undefined} />
            {m.latestUpdates.length ? <UpdatesTimeline updates={m.latestUpdates} /> : <EmptyState title="No updates published yet" />}
          </section>

          {m.roadmap.length > 0 && (
            <section aria-labelledby="roadmap">
              <SectionHeading title="Roadmap" action={{ label: 'Full roadmap', href: `/missions/${m.slug}/roadmap` }} />
              <RoadmapList items={m.roadmap.slice(0, 4)} />
            </section>
          )}

          {m.milestones.length > 0 && (
            <section aria-labelledby="milestones">
              <h2 id="milestones" className="mb-5 font-display text-2xl font-semibold text-fg">Milestones</h2>
              <MilestoneList items={m.milestones} />
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl border border-line/70 bg-surface/80 p-6">
            <h2 className="font-display text-lg font-semibold text-fg">Key dates</h2>
            <dl className="mt-4 divide-y divide-line/60">
              {dates.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium text-fg">{v ?? '—'}</dd>
                </div>
              ))}
            </dl>
          </section>
          {m.coverImage && (
            <figure className="rounded-2xl border border-line/70 bg-surface/70 p-4 text-xs">
              <p className="font-medium text-fg">Cover image</p>
              <Attribution media={m.coverImage} />
            </figure>
          )}
          {m.relatedArticles.length > 0 && (
            <section className="rounded-2xl border border-line/70 bg-surface/70 p-6">
              <h2 className="font-display text-lg font-semibold text-fg">Learn more</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {m.relatedArticles.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/articles/${a.slug}`} className="font-medium text-fg hover:text-accent">
                      {a.title}
                    </Link>
                    {a.summary && <p className="mt-0.5 line-clamp-2 text-muted">{a.summary}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ButtonLink href="/quiz" variant="ghost">
            Test your knowledge →
          </ButtonLink>
        </aside>
      </Container>
    </article>
  );
}
