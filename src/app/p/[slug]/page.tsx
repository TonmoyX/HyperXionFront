import { permanentRedirect } from 'next/navigation';
import { CmsPageView, cmsMetadata } from '@/components/cms/CmsPageView';
import { slugParams } from '@/lib/static-params';

/** Prerender every published page at build time; new ones render on first visit (ISR). */
export function generateStaticParams() {
  return slugParams('/p');
}

type Props = { params: Promise<{ slug: string }> };

/** Pages that have their own URL. Serving them at /p/:slug as well would be duplicate content. */
const DEDICATED: Record<string, string> = { home: '/', about: '/about', explore: '/explore', contact: '/contact', privacy: '/privacy', terms: '/terms', 'black-holes': '/black-holes', stars: '/stars', galaxies: '/galaxies', comets: '/comets', spacecraft: '/spacecraft', 'rocket-science': '/rocket-science', 'solar-system': '/solar-system', missions: '/missions', articles: '/articles', quiz: '/quiz', discoveries: '/discoveries' };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return cmsMetadata(slug, DEDICATED[slug] ?? `/p/${slug}`);
}

/** Additional CMS pages created in the Pages Manager are served at /p/:slug. */
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (DEDICATED[slug]) permanentRedirect(DEDICATED[slug]);
  return <CmsPageView slug={slug} />;
}
