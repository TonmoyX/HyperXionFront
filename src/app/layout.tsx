import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { clampDescription, getNavigation, getSettings } from '@/lib/seo';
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
  const verification = { ...(seo?.googleVerification && { google: seo.googleVerification }), ...(seo?.bingVerification && { other: { 'msvalidate.01': seo.bingVerification } }) };
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo?.defaultTitle ?? name, template: seo?.titleTemplate ?? `%s · ${name}` },
    description: clampDescription(seo?.defaultDescription),
    applicationName: name,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: { siteName: name, type: 'website', locale: 'en_GB' },
    twitter: { card: 'summary_large_image' },
    formatDetection: { telephone: false, address: false, email: false },
    ...(Object.keys(verification).length && { verification }),
  };
}

/**
 * Runs before first paint: flags low-power devices (few cores, little memory, Data Saver) so CSS
 * can drop blur, animation and transitions for them. Kept tiny and dependency-free.
 */
const LITE_SCRIPT = `try{var n=navigator,c=n.connection;if((n.hardwareConcurrency||8)<=4||(n.deviceMemory||8)<=4||(c&&(c.saveData||/2g/.test(c.effectiveType||''))))document.documentElement.classList.add('lite')}catch(e){}`;

export const viewport: Viewport = { themeColor: '#070B16', colorScheme: 'dark' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, nav] = await Promise.all([getSettings(), getNavigation()]);
  const name = settings['site.identity']?.siteName ?? 'HyperXion';
  const sameAs = (settings['site.social']?.links ?? []).map((l) => l.href).filter((h) => /^https?:\/\//.test(h));
  return (
    <html lang="en-GB" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LITE_SCRIPT }} />
      </head>
      <body className="min-h-screen">
        <div className="starfield" aria-hidden />
        <AnnouncementBar settings={settings} />
        <SiteHeader nav={nav.header} settings={settings} />
        <main id="main">{children}</main>
        <SiteFooter nav={nav.footer} header={nav.header} settings={settings} />
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': `${SITE_URL}/#organization`,
                name,
                url: SITE_URL,
                logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.svg` },
                ...(settings['site.contact']?.email && { email: settings['site.contact'].email }),
                ...(sameAs.length && { sameAs }),
              },
              {
                '@type': 'WebSite',
                '@id': `${SITE_URL}/#website`,
                name,
                url: SITE_URL,
                inLanguage: 'en-GB',
                ...(settings['site.seo']?.defaultDescription && { description: settings['site.seo'].defaultDescription }),
                publisher: { '@id': `${SITE_URL}/#organization` },
              },
            ],
          }}
        />
      </body>
    </html>
  );
}
