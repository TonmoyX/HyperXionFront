import { CmsPageView, cmsMetadata } from '@/components/cms/CmsPageView';

export const generateMetadata = () => cmsMetadata('terms', '/terms');

export default function Page() {
  return <CmsPageView slug="terms" />;
}
