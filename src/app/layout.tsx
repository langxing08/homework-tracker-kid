import type { Metadata } from 'next';
import { DM_Sans, Newsreader } from 'next/font/google';
import './globals.css';
import { WorkspaceProvider } from '@/lib/children';
import ConsentBanner from '@/components/consent-banner';
import AnalyticsLoader from '@/components/analytics-loader';
import SiteEventsLoader from '@/components/site-events-loader';
import { getSiteConfig } from '@/lib/site-config';

// Self-hosted at build time: served from our own domain, no runtime
// dependency on fonts.googleapis.com (unreachable in some regions and
// render-blocking when it hangs).
const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-dm-sans',
});
const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['500', '600'],
  display: 'swap',
  variable: '--font-newsreader',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://homework-kid.online'),
  alternates: { canonical: '/' },
  title: 'Homework Tracker for Parents | Plan Schoolwork and Track Progress',
  description: 'Organize weekly schoolwork, track progress, and connect completed tasks with parent-set rewards. Homework Tracker helps families keep homework clear across phones, computers, and iPad.',
  openGraph: {
    type: 'website',
    siteName: 'Homework Tracker',
    title: 'Homework Tracker for Parents | Plan Schoolwork and Track Progress',
    description: 'See what homework is done, what is due, and what needs attention today. Kids earn points and streaks; parents stay the parent, not the homework police.',
    url: '/',
    images: [{ url: '/hero/progress-demo.webp', width: 1530, height: 1584, alt: 'Homework Tracker parent progress dashboard preview' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Homework Tracker for Parents',
    description: 'Plan schoolwork, track progress, and reward completed homework — one parent workspace for the whole family.',
    images: ['/hero/progress-demo.webp'],
  },
};

// The analytics tags live in the site's settings (D1 site_settings,
// migration 0011). Reading them at request time makes every segment render
// dynamically: prerendered HTML would bake in whatever the build saw (no
// database — empty tags) and the owner's ids would never load.
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const siteConfig = await getSiteConfig();
  return (
    <>
      {/* html/body live here so the font variables cascade everywhere */}
      <html lang="en" className={`${dmSans.variable} ${newsreader.variable}`}>
        <body>
          <WorkspaceProvider>{children}</WorkspaceProvider>
          <ConsentBanner/>
          <AnalyticsLoader tags={siteConfig.analyticsTags ?? {}} />
          <SiteEventsLoader/>
        </body>
      </html>
    </>
  );
}
