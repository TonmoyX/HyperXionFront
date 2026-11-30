import type { ReactNode } from 'react';
import { getCmsPage } from '../cms/CmsPageView';
import { SectionRenderer } from '../sections/SectionRenderer';
import { Container, EmptyState, PageHeader } from '../ui';
import { Breadcrumbs } from '../Breadcrumbs';

/**
 * Category landing: the intro comes from an optional CMS page with the same slug (editable in the
 * Pages Manager), falling back to built-in copy; the items below come from the database.
 */
export async function CategoryPage({ slug, fallback, crumbs, children, empty, art }: { slug: string; fallback: { eyebrow: string; title: string; subtitle: string }; crumbs: { label: string; href?: string }[]; children: ReactNode; empty?: boolean; art?: ReactNode }) {
  const page = await getCmsPage(slug);
  return (
    <>
      {page?.sections.length ? <SectionRenderer sections={page.sections} heroArt={art} /> : <PageHeader {...fallback} />}
      <Container className="pb-6">
        <Breadcrumbs items={crumbs} />
        {empty ? <EmptyState title="Nothing published here yet" message="New entries added in the Control Center will appear automatically." /> : children}
      </Container>
    </>
  );
}
