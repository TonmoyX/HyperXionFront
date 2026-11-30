import { CmsPageView, cmsMetadata } from '@/components/cms/CmsPageView';

export const generateMetadata = () => cmsMetadata('explore', '/explore');

export default function Page() {
  return <CmsPageView slug="explore" />;
}
