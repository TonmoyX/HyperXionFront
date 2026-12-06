import { getCmsPage } from '@/components/cms/CmsPageView';
import { apiList, qs, safe } from '@/lib/api';
import type { ArticleCard as A } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { ArticleCard } from '@/components/cards';
import { Container, EmptyState, PageHeader } from '@/components/ui';
import { Pagination } from '@/components/Pagination';

export const generateMetadata = () => landingMetadata('discoveries', '/discoveries', { title: 'Space Discoveries That Changed What We Know', description: 'Hidden oceans, methane lakes and other findings from missions and telescopes, explained without the jargon and linked back to the sources.' }, getCmsPage);

export default async function DiscoveriesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const r = await safe(apiList<A>(`/articles${qs({ kind: 'discovery', page, limit: 12 })}`, ['articles']), null);
  const [lead, ...rest] = r?.items ?? [];
  return (
    <>
      <PageHeader eyebrow="Discoveries" title="Space discoveries" subtitle="An ocean under the ice, rain made of methane, and other things we only found out because we sent something to look." />
      <Container className="py-8">
        {!lead ? (
          <EmptyState title="No discoveries published yet" />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <div className="md:col-span-2 lg:row-span-2">
              <ArticleCard article={lead} />
            </div>
            {rest.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        )}
        {r && <Pagination page={r.page} totalPages={r.totalPages} basePath="/discoveries" />}
      </Container>
    </>
  );
}
