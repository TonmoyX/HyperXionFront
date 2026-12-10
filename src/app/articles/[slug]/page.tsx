import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/api';
import type { ArticleDetail } from '@/lib/types';
import { pageMetadata, publisher } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { ARTICLE_KIND_LABEL, date } from '@/lib/format';
import { Badge, Container, SectionHeading } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Markdown } from '@/components/Markdown';
import { Attribution, MediaImage } from '@/components/MediaImage';
import { ArticleCard } from '@/components/cards';
import { JsonLd } from '@/components/JsonLd';
import { slugParams } from '@/lib/static-params';

/** Prerender every published page at build time; new ones render on first visit (ISR). */
export function generateStaticParams() {
  return slugParams('/articles');
}

type Props = { params: Promise<{ slug: string }> };
const getArticle = (slug: string) => apiGetOrNull<ArticleDetail>(`/articles/${encodeURIComponent(slug)}`, ['articles', `articles:${slug}`]);

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();
  return pageMetadata({ title: a.seoTitle ?? a.title, description: a.seoDescription ?? a.summary, path: `/articles/${a.slug}`, image: a.coverImage, type: 'article', publishedTime: a.publishedAt, modifiedTime: a.updatedAt });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();
  return (
    <article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.seoTitle ?? a.title,
          description: a.seoDescription ?? a.summary,
          mainEntityOfPage: absoluteUrl(`/articles/${a.slug}`),
          publisher: await publisher(),
          ...(a.tags?.length && { keywords: a.tags.join(', ') }),
          url: absoluteUrl(`/articles/${a.slug}`),
          datePublished: a.publishedAt,
          dateModified: a.updatedAt,
          ...(a.author && { author: { '@type': 'Person', name: a.author.displayName } }),
          ...(a.coverImage && { image: a.coverImage.url }),
        }}
      />
      <Container className="max-w-3xl pt-8 sm:pt-10">
        <Breadcrumbs items={[{ label: a.kind === 'discovery' ? 'Discoveries' : 'Articles', href: a.kind === 'discovery' ? '/discoveries' : '/articles' }, { label: a.title }]} />
        <div className="flex items-center gap-3 text-sm text-muted">
          <Badge color={a.kind === 'discovery' ? 'sky' : 'indigo'}>{ARTICLE_KIND_LABEL[a.kind]}</Badge>
          {a.publishedAt && <time dateTime={a.publishedAt}>{date(a.publishedAt)}</time>}
          {a.author && <span>· {a.author.displayName}</span>}
        </div>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight text-fg sm:text-5xl">{a.title}</h1>
        {a.summary && <p className="mt-5 text-xl text-muted">{a.summary}</p>}
      </Container>
      {a.coverImage && (
        <Container className="mt-6 max-w-5xl">
          <figure>
            <MediaImage media={a.coverImage} priority sizes="(min-width:1024px) 1024px, 100vw" className="w-full rounded-3xl border border-line/60" />
            <Attribution media={a.coverImage} />
          </figure>
        </Container>
      )}
      <Container className="max-w-3xl py-8">
        <Markdown source={a.contentMd} />
        {a.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-line/60 pt-6">
            {a.tags.map((t) => (
              <Link key={t} href={`/articles?tag=${t}`} className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:text-fg">
                #{t}
              </Link>
            ))}
          </div>
        )}
      </Container>
      {a.related.length > 0 && (
        <Container className="pb-6">
          <SectionHeading title="Keep reading" />
          <div className="grid gap-5 md:grid-cols-3">
            {a.related.map((r) => (
              <ArticleCard key={r.id} article={r} />
            ))}
          </div>
        </Container>
      )}
    </article>
  );
}
