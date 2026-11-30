import { CmsPageView, cmsMetadata } from '@/components/cms/CmsPageView';

export const generateMetadata = () => cmsMetadata('home', '/');

/** Homepage — composed entirely from the "home" CMS page sections. */
export default function HomePage() {
  return <CmsPageView slug="home" />;
}
