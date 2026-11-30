import { CmsPageView, cmsMetadata } from '@/components/cms/CmsPageView';

export const generateMetadata = () => cmsMetadata('contact', '/contact');

export default function Page() {
  return <CmsPageView slug="contact" />;
}
