import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/api';
import type { DocumentDetail } from '@/lib/types';
import { pageMetadata, publisher } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { DIFFICULTY_LABEL, fileSize } from '@/lib/format';
import { Badge, Container, SectionHeading } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Markdown } from '@/components/Markdown';
import { JsonLd } from '@/components/JsonLd';
import { DocumentCard } from '@/features/documents/DocumentCard';

/** Nothing is prerendered at build time; each page is rendered on first visit, then cached (ISR). */
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };
const getDoc = (slug: string) => apiGetOrNull<DocumentDetail>(`/documents/${encodeURIComponent(slug)}`, ['documents', `documents:${slug}`]);

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const d = await getDoc(slug);
  if (!d) notFound();
  return pageMetadata({ title: d.seoTitle ?? d.title, description: d.seoDescription ?? d.summary, path: `/rocket-science/${d.slug}`, image: d.coverImage, type: 'article', modifiedTime: d.updatedAt });
}

export default async function DocumentPage({ params }: Props) {
  const { slug } = await params;
  const d = await getDoc(slug);
  if (!d) notFound();
  const download = `/api/v1/documents/${d.slug}/download`;
  const facts: [string, string | null][] = [
    ['Topic', d.topic],
    ['Level', DIFFICULTY_LABEL[d.level]],
    ['Authors', d.authors],
    ['Publisher', d.publisher],
    ['Year', d.publishedYear ? String(d.publishedYear) : null],
    ['License', d.license],
    ['File', d.file ? `PDF · ${fileSize(d.file.byteSize)}` : null],
    ['Downloads', String(d.downloadCount)],
  ];
  return (
    <article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'DigitalDocument',
          name: d.title,
          description: d.summary,
          url: absoluteUrl(`/rocket-science/${d.slug}`),
          encodingFormat: 'application/pdf',
          isAccessibleForFree: true,
          publisher: await publisher(),
          ...(d.authors && { author: d.authors }),
          ...(d.license && { license: d.license }),
          dateModified: d.updatedAt,
        }}
      />
      <Container className="pt-6 sm:pt-10">
        <Breadcrumbs items={[{ label: 'Rocket Science', href: '/rocket-science' }, { label: d.title }]} />
        <div className="flex flex-wrap items-center gap-2">
          {d.topic && <Badge color="indigo">{d.topic}</Badge>}
          <Badge color={d.level === 'beginner' ? 'green' : d.level === 'intermediate' ? 'amber' : 'red'}>{DIFFICULTY_LABEL[d.level]}</Badge>
          <Badge color="sky">Free · No account needed</Badge>
        </div>
        <h1 className="mt-3 max-w-4xl font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{d.title}</h1>
        {d.summary && <p className="mt-3 max-w-3xl text-lg text-muted">{d.summary}</p>}
        {d.file && (
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={download} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-bg shadow-[0_0_30px_-8px_rgb(56_189_248/0.8)] hover:bg-sky-300">
              ↓ Download PDF <span className="font-normal opacity-80">({fileSize(d.file.byteSize)})</span>
            </a>
            <a href={d.file.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-2.5 text-sm font-semibold text-fg hover:border-accent/60">
              Open in new tab ↗
            </a>
          </div>
        )}
      </Container>

      <Container className="grid gap-8 py-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0 space-y-6">
          {d.file ? (
            <div className="overflow-hidden rounded-2xl border border-line/70 bg-surface/70">
              <object data={`${d.file.url}#view=FitH`} type="application/pdf" className="block h-[75vh] min-h-[520px] w-full" aria-label={`${d.title} (PDF)`}>
                <div className="flex h-[320px] flex-col items-center justify-center gap-3 p-6 text-center text-muted">
                  <p>Your browser can’t display the PDF here.</p>
                  <a href={download} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-bg">Download the PDF</a>
                </div>
              </object>
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">The file for this document is not available right now.</p>
          )}
          {d.descriptionMd && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-fg">About this document</h2>
              <Markdown source={d.descriptionMd} />
            </section>
          )}
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl border border-line/70 bg-surface/80 p-5">
            <h2 className="font-display text-lg font-semibold text-fg">Details</h2>
            <dl className="mt-3 divide-y divide-line/60">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-medium text-fg">{v}</dd></div>
              ))}
            </dl>
            {d.sourceUrl && (
              <a href={d.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm text-accent hover:text-fg">Original source ↗</a>
            )}
          </section>
          {d.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">{d.tags.map((t) => <span key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">#{t}</span>)}</div>
          )}
        </aside>
      </Container>

      {d.related.length > 0 && (
        <Container className="pb-4">
          <SectionHeading title="More to read" action={{ label: 'Full library', href: '/rocket-science' }} />
          <div className="grid gap-4 md:grid-cols-2">{d.related.map((r) => <DocumentCard key={r.id} doc={r} />)}</div>
        </Container>
      )}
    </article>
  );
}
