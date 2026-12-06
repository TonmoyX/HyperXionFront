import { getCmsPage } from '@/components/cms/CmsPageView';
import Link from 'next/link';
import { apiList, qs, safe } from '@/lib/api';
import type { MissionCard as M, MissionStatus, MissionType } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { MISSION_STATUS_LABEL, MISSION_TYPE_LABEL } from '@/lib/format';
import { MissionCard } from '@/components/cards';
import { Container, EmptyState, PageHeader } from '@/components/ui';
import { Pagination } from '@/components/Pagination';

export const generateMetadata = () => landingMetadata('missions', '/missions', { title: 'Space Missions: Past, Present and Planned', description: 'Follow real missions like Perseverance, Europa Clipper and Voyager 1, look back at Apollo 11, and see where each one stands, with dates and progress.' }, getCmsPage);

type SP = Promise<{ status?: string; type?: string; page?: string }>;
const STATUSES = Object.keys(MISSION_STATUS_LABEL) as MissionStatus[];
const TYPES = Object.keys(MISSION_TYPE_LABEL) as MissionType[];

export default async function MissionsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as MissionStatus) ? sp.status : undefined;
  const type = TYPES.includes(sp.type as MissionType) ? sp.type : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const r = await safe(apiList<M>(`/missions${qs({ status, missionType: type, page, limit: 12 })}`, ['missions']), null);

  const chip = (label: string, params: Record<string, string | undefined>, active: boolean) => {
    const u = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
    return (
      <Link key={label} href={`/missions${u ? `?${u}` : ''}`} className={`rounded-full border px-3.5 py-1.5 text-sm transition ${active ? 'border-accent bg-accent/10 text-fg' : 'border-line text-muted hover:text-fg'}`} aria-current={active ? 'true' : undefined}>
        {label}
      </Link>
    );
  };

  return (
    <>
      <PageHeader eyebrow="Missions" title="Space missions" subtitle="Rovers, probes and crewed flights, past and present, plus a couple of our own concept studies. Each one is labelled so you know which is which." />
      <Container className="py-6">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2" aria-label="Filter by status">
            {chip('All statuses', { type }, !status)}
            {STATUSES.map((s) => chip(MISSION_STATUS_LABEL[s], { status: s, type }, status === s))}
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Filter by type">
            {chip('All types', { status }, !type)}
            {TYPES.map((t) => chip(MISSION_TYPE_LABEL[t], { status, type: t }, type === t))}
          </div>
        </div>
        <div className="mt-6">
          {!r ? (
            <EmptyState title="Missions are temporarily unavailable" />
          ) : r.items.length === 0 ? (
            <EmptyState title="No missions match these filters" action={{ label: 'Clear filters', href: '/missions' }} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {r.items.map((m) => (
                <MissionCard key={m.id} mission={m} />
              ))}
            </div>
          )}
          {r && <Pagination page={r.page} totalPages={r.totalPages} basePath="/missions" params={{ status, type }} />}
        </div>
      </Container>
    </>
  );
}
