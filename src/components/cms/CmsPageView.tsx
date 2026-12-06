import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/api';
import type { CmsPage } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { SectionRenderer } from '../sections/SectionRenderer';
import { PageHeader } from '../ui';
import { date } from '@/lib/format';

export const getCmsPage = (slug: string) => apiGetOrNull<CmsPage>(`/pages/${slug}`, ['pages', `pages:${slug}`]);

/** The hero block's content of a CMS page (eyebrow, title, subtitle, image…), if any. */
export const heroOf = (page: CmsPage | null) => page?.sections.find((s) => s.sectionKey === 'hero')?.content ?? null;

export async function cmsMetadata(slug: string, path: string) {
  const page = await getCmsPage(slug);
  if (!page) return {};
  // The homepage uses the site's default title as-is rather than "Home · Site name".
  if (path === '/') return pageMetadata({ title: null, description: page.seoDescription, path });
  return pageMetadata({ title: page.seoTitle ?? page.title, description: page.seoDescription, path });
}

/** Renders any CMS page: sections come entirely from the Admin Control Center. */
export async function CmsPageView({ slug }: { slug: string }) {
  const page = await getCmsPage(slug);
  if (!page) notFound();
  const startsWithHero = page.sections[0]?.sectionKey === 'hero';
  return (
    <>
      {!startsWithHero && <PageHeader title={page.title} />}
      <SectionRenderer sections={page.sections} isFirstHero={startsWithHero} />
      {page.pageType === 'legal' && <p className="mx-auto max-w-3xl px-5 text-sm text-muted">Last updated {date(page.updatedAt)}</p>}
    </>
  );
}
