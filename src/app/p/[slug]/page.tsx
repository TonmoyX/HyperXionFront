import { CmsPageView, cmsMetadata } from '@/components/cms/CmsPageView';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return cmsMetadata(slug, `/p/${slug}`);
}

/** Additional CMS pages created in the Pages Manager are served at /p/:slug. */
export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <CmsPageView slug={slug} />;
}
