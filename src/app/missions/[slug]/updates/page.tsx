import { notFound } from 'next/navigation';
import { ApiError, apiList, qs } from '@/lib/api';
import type { MissionUpdate } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { Container, EmptyState, PageHeader } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { UpdatesTimeline } from '@/components/timeline';
import { Pagination } from '@/components/Pagination';
import { getMission } from '../data';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const m = await getMission(slug);
  if (!m) notFound();
  return pageMetadata({ title: `${m.title}: Latest Mission Updates`, description: `News from ${m.title} in the order it happened, from launch day to the most recent milestone.`, path: `/missions/${slug}/updates` });
}

export default async function UpdatesPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const mission = await getMission(slug);
  if (!mission) notFound();
  const r = await apiList<MissionUpdate>(`/missions/${encodeURIComponent(slug)}/updates${qs({ page, limit: 10 })}`, ['missions', `missions:${slug}`]).catch((e) => {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  });
  return (
    <>
      <PageHeader eyebrow="Mission updates" title={mission.title} subtitle="What happened and when, oldest first." />
      <Container className="max-w-3xl py-8">
        <Breadcrumbs items={[{ label: 'Missions', href: '/missions' }, { label: mission.title, href: `/missions/${slug}` }, { label: 'Updates' }]} />
        {r.items.length ? <UpdatesTimeline updates={r.items} full /> : <EmptyState title="No updates published yet" />}
        <Pagination page={r.page} totalPages={r.totalPages} basePath={`/missions/${slug}/updates`} />
      </Container>
    </>
  );
}
