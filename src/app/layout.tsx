import type { Metadata } from 'next';
import { Assistant } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Providers } from '@/components/providers';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { FacebookPixel } from '@/components/analytics/FacebookPixel';
import { PageProgress } from '@/components/layout/PageProgress';
import { fetchSiteSettingsWithStatus, getSiteCategories, getSiteSettings } from '@/lib/settings';

const assistant = Assistant({
  subsets: ['latin'],
  variable: '--font-assistant',
  display: 'swap',
});

function resolveSiteUrl(): string {
  const raw = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://thefirecutter.store';
  return raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
}
const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.title || 'Fire Cutter';
  const tagline = settings.tagline || 'Export Mens clothing';
  const description = `Shop high-quality collections at ${title}. Precision craftsmanship and exceptional comfort.`;
  const siteUrl = resolveSiteUrl();

  let metadataBaseUrl: URL;
  try {
    metadataBaseUrl = new URL(siteUrl);
  } catch {
    metadataBaseUrl = new URL('https://thefirecutter.store');
  }

  return {
    metadataBase: metadataBaseUrl,
    title: {
      default: `${title} | ${tagline}`,
      template: `%s | ${title}`,
    },
    description,
    keywords: ['clothing', 'mens clothing', 'fashion', 'apparel', title.toLowerCase()],
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.png', type: 'image/png' },
      ],
      apple: '/apple-touch-icon.png',
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: siteUrl,
      siteName: title,
      title: `${title} | ${tagline}`,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${tagline}`,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ settings, isFallback }, categories] = await Promise.all([
    fetchSiteSettingsWithStatus(),
    getSiteCategories(),
  ]);

  return (
    <html lang="en" className={assistant.variable} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-white" suppressHydrationWarning>
        {FB_PIXEL_ID && (
          <>
            <Script
              id="fb-pixel"
              strategy="lazyOnload"
              dangerouslySetInnerHTML={{
                __html: `
                  !function(f,b,e,v,n,t,s)
                  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                  n.queue=[];t=b.createElement(e);t.async=!0;
                  t.src=v;s=b.getElementsByTagName(e)[0];
                  s.parentNode.insertBefore(t,s)}(window, document,'script',
                  'https://connect.facebook.net/en_US/fbevents.js');
                  fbq('init', '${FB_PIXEL_ID}');
                  fbq('track', 'PageView');
                `,
              }}
            />
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: 'none' }}
                src={`https://www.facebook.com/tr?id=${FB_PIXEL_ID}&ev=PageView&noscript=1`}
                alt=""
              />
            </noscript>
          </>
        )}
        <FacebookPixel />
        <Providers
          initialSettings={isFallback ? undefined : settings}
          hasLiveSettings={!isFallback}
          initialCategories={categories}
        >
          <PageProgress />
          <AnnouncementBar
            initialAnnouncement={settings.announcement}
            initialEnabled={settings.announcementEnabled !== false}
            initialLink={settings.announcementLink || ''}
          />
          <Navbar
            initialBrandTitle={settings.title}
            initialTagline={settings.tagline}
            initialLogo={settings.logo}
            initialCategories={categories}
          />
          <main className="flex-1">{children}</main>
          <div className="pb-16 md:pb-0">
            <Footer
              initialTitle={settings.title}
              initialTagline={settings.tagline}
              initialLogo={settings.logo}
              initialCategories={categories}
            />
          </div>
          <WhatsAppButton />
          <MobileBottomNav initialCategories={categories} />
        </Providers>
      </body>
    </html>
  );
}
