import { CmsPageView, cmsMetadata } from '@/components/cms/CmsPageView';

export const generateMetadata = () => cmsMetadata('about', '/about');

export default function Page() {
  return <CmsPageView slug="about" />;
}
