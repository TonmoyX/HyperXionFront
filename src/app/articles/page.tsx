import { getCmsPage } from '@/components/cms/CmsPageView';
import Link from 'next/link';
import { apiList, qs, safe } from '@/lib/api';
import type { ArticleCard as A, ArticleKind } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { ARTICLE_KIND_LABEL } from '@/lib/format';
import { ArticleCard } from '@/components/cards';
import { Container, EmptyState, PageHeader } from '@/components/ui';
import { Pagination } from '@/components/Pagination';

export const generateMetadata = () => landingMetadata('articles', '/articles', { title: 'Space Articles and Explainers', description: "Plain-English explainers on planets, moons and exploration: how big the Solar System really is, why Europa might host life, Titan's methane seas and more." }, getCmsPage);

const KINDS = Object.keys(ARTICLE_KIND_LABEL) as ArticleKind[];

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ kind?: string; page?: string; tag?: string }> }) {
  const sp = await searchParams;
  const kind = KINDS.includes(sp.kind as ArticleKind) ? sp.kind : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const tag = sp.tag && /^[a-z0-9-]{1,40}$/.test(sp.tag) ? sp.tag : undefined;
  const r = await safe(apiList<A>(`/articles${qs({ kind, tag, page, limit: 12 })}`, ['articles']), null);
  return (
    <>
      <PageHeader eyebrow="Articles" title="Space articles and explainers" subtitle={tag ? `Articles tagged “${tag}”.` : 'Longer reads on planets, moons and exploration, written to make sense without a physics degree.'} />
      <Container className="py-6">
        <div className="flex flex-wrap gap-2">
          {[undefined, ...KINDS].map((k) => (
            <Link key={k ?? 'all'} href={k ? `/articles?kind=${k}` : '/articles'} className={`rounded-full border px-3.5 py-1.5 text-sm ${kind === k ? 'border-accent bg-accent/10 text-fg' : 'border-line text-muted hover:text-fg'}`}>
              {k ? ARTICLE_KIND_LABEL[k] : 'All'}
            </Link>
          ))}
        </div>
        <div className="mt-6">
          {r?.items.length ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {r.items.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          ) : (
            <EmptyState title="No articles yet" />
          )}
          {r && <Pagination page={r.page} totalPages={r.totalPages} basePath="/articles" params={{ kind, tag }} />}
        </div>
      </Container>
    </>
  );
}
