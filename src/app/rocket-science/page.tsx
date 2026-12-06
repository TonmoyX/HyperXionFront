import { getCmsPage } from '@/components/cms/CmsPageView';
import { API_TIMEOUT_MS, ApiError, qs, safe } from '@/lib/api';
import type { Difficulty, DocumentCard as Doc } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { DIFFICULTY_LABEL } from '@/lib/format';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { RocketVisual } from '@/components/RocketVisual';
import { EmptyState } from '@/components/ui';
import { Pagination } from '@/components/Pagination';
import { DocumentCard } from '@/features/documents/DocumentCard';
import { DocFilters } from '@/features/documents/DocFilters';

export async function generateMetadata() {
  return landingMetadata('rocket-science', '/rocket-science', { title: 'Rocket Science Guides: Free PDFs on Propulsion and Orbits', description: 'Short, free PDF guides to how rockets work: thrust, the rocket equation, delta-v and orbital mechanics, with worked numbers you can check yourself.' }, getCmsPage);
}

const LEVELS = Object.keys(DIFFICULTY_LABEL) as Difficulty[];
const BASE = process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api/v1';

/** Fetches the list including meta.topics (kept on the same tags so it revalidates with publishing). */
async function load(params: Record<string, string | number | undefined>) {
  const res = await fetch(`${BASE}/documents${qs({ collection: 'rocket-science', ...params })}`, { next: { tags: ['documents', 'rocket-science'], revalidate: 300 }, signal: AbortSignal.timeout(API_TIMEOUT_MS) });
  if (!res.ok) throw new ApiError(res.status, 'ERROR', res.statusText);
  const body = (await res.json()) as { data: Doc[]; meta: { page: number; totalPages: number; total: number; topics: string[] } };
  return body;
}

export default async function RocketSciencePage({ searchParams }: { searchParams: Promise<{ topic?: string; level?: string; page?: string }> }) {
  const sp = await searchParams;
  const level = LEVELS.includes(sp.level as Difficulty) ? sp.level : undefined;
  const topic = sp.topic && sp.topic.length <= 80 ? sp.topic : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const r = await safe(load({ topic, level, page, limit: 12 }), null);
  return (
    <CategoryPage
      slug="rocket-science"
      crumbs={[{ label: 'Rocket Science' }]}
      fallback={{ eyebrow: 'Rocket Science', title: 'Rocket Science', subtitle: 'Short PDF guides that explain how rockets actually get to orbit. Free, and no sign-up.' }}
      art={<RocketVisual size={240} />}
    >
      <DocFilters basePath="/rocket-science" topics={r?.meta.topics ?? []} levels={LEVELS.map((l) => ({ value: l, label: DIFFICULTY_LABEL[l] }))} topic={topic} level={level} />
      <div className="mt-6">
        {!r ? (
          <EmptyState title="The library is temporarily unavailable" />
        ) : r.data.length === 0 ? (
          <EmptyState title={topic || level ? 'No documents match these filters' : 'No documents published yet'} action={topic || level ? { label: 'Show all', href: '/rocket-science' } : undefined} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {r.data.map((d) => <DocumentCard key={d.id} doc={d} />)}
          </div>
        )}
        {r && <Pagination page={r.meta.page} totalPages={r.meta.totalPages} basePath="/rocket-science" params={{ topic, level }} />}
      </div>
    </CategoryPage>
  );
}
