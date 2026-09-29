import type { Metadata } from 'next';
import Script from 'next/script';
import { DM_Sans, Newsreader } from 'next/font/google';
import './globals.css';
import { WorkspaceProvider } from '@/lib/children';
import ConsentBanner from '@/components/consent-banner';
import OptionalAnalytics from '@/components/optional-analytics';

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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* html/body live here so the font variables cascade everywhere */}
      <html lang="en" className={`${dmSans.variable} ${newsreader.variable}`}>
        <body>
          <WorkspaceProvider>{children}</WorkspaceProvider>
          <ConsentBanner/>
          <OptionalAnalytics/>
          <Script defer data-domain="homework-kid.online" src="https://plausible.shipsolo.io/js/script.js" strategy="afterInteractive" />
        </body>
      </html>
    </>
  );
}
