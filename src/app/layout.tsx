import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { getNavigation, getSettings } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import { AnnouncementBar, SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { JsonLd } from '@/components/JsonLd';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const seo = s['site.seo'];
  const name = s['site.identity']?.siteName ?? 'HyperXion';
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo?.defaultTitle ?? name, template: seo?.titleTemplate ?? `%s · ${name}` },
    description: seo?.defaultDescription,
    applicationName: name,
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { themeColor: '#070B16', colorScheme: 'dark' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, nav] = await Promise.all([getSettings(), getNavigation()]);
  const name = settings['site.identity']?.siteName ?? 'HyperXion';
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body className="min-h-screen">
        <div className="starfield" aria-hidden />
        <AnnouncementBar settings={settings} />
        <SiteHeader nav={nav.header} settings={settings} />
        <main id="main">{children}</main>
        <SiteFooter nav={nav.footer} header={nav.header} settings={settings} />
        <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Organization', name, url: SITE_URL, ...(settings['site.contact']?.email && { email: settings['site.contact'].email }) }} />
      </body>
    </html>
  );
}
