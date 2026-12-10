import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/api';
import type { Milestone, MissionStatus, RoadmapItem } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { Container, EmptyState, MissionStatusBadge, PageHeader, ProgressBar } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { MilestoneList, RoadmapList } from '@/components/timeline';
import { slugParams } from '@/lib/static-params';

/** Prerender every published page at build time; new ones render on first visit (ISR). */
export function generateStaticParams() {
  return slugParams('/missions', '/roadmap');
}

type Props = { params: Promise<{ slug: string }> };
type Roadmap = { mission: { slug: string; title: string; progressPercent: number; operationalStatus: MissionStatus }; items: RoadmapItem[] };

const tags = (slug: string) => ['missions', `missions:${slug}`];

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const r = await apiGetOrNull<Roadmap>(`/missions/${encodeURIComponent(slug)}/roadmap`, tags(slug));
  if (!r) notFound();
  return pageMetadata({ title: `${r.mission.title} Roadmap and Milestones`, description: `Where ${r.mission.title} stands right now: the phases already done, the work in progress and the milestones still ahead.`, path: `/missions/${slug}/roadmap` });
}

export default async function RoadmapPage({ params }: Props) {
  const { slug } = await params;
  const [r, ms] = await Promise.all([
    apiGetOrNull<Roadmap>(`/missions/${encodeURIComponent(slug)}/roadmap`, tags(slug)),
    apiGetOrNull<{ items: Milestone[] }>(`/missions/${encodeURIComponent(slug)}/milestones`, tags(slug)),
  ]);
  if (!r) notFound();
  const done = r.items.filter((i) => i.status === 'completed').length;
  return (
    <>
      <PageHeader eyebrow="Mission roadmap" title={r.mission.title}>
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <MissionStatusBadge status={r.mission.operationalStatus} />
          <span className="text-sm text-muted">
            {done} of {r.items.length} roadmap items complete
          </span>
        </div>
        <div className="mt-6 max-w-md">
          <ProgressBar value={r.mission.progressPercent} label="Overall progress" />
        </div>
      </PageHeader>
      <Container className="grid gap-8 py-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <Breadcrumbs items={[{ label: 'Missions', href: '/missions' }, { label: r.mission.title, href: `/missions/${slug}` }, { label: 'Roadmap' }]} />
          {r.items.length ? <RoadmapList items={r.items} /> : <EmptyState title="No public roadmap items yet" />}
        </div>
        <aside>
          <h2 className="mb-4 font-display text-xl font-semibold text-fg">Milestones</h2>
          {ms?.items.length ? <MilestoneList items={ms.items} /> : <p className="text-sm text-muted">No public milestones yet.</p>}
        </aside>
      </Container>
    </>
  );
}
