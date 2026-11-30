import { CmsPageView, cmsMetadata } from '@/components/cms/CmsPageView';

export const generateMetadata = () => cmsMetadata('privacy', '/privacy');

export default function Page() {
  return <CmsPageView slug="privacy" />;
}
