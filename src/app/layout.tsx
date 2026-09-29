import type { Metadata } from 'next';
import { DM_Sans, Newsreader } from 'next/font/google';
import './globals.css';
import { WorkspaceProvider } from '@/lib/children';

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
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* html/body live here so the font variables cascade everywhere */}
      <html lang="en" className={`${dmSans.variable} ${newsreader.variable}`}>
        <body>
          <WorkspaceProvider>{children}</WorkspaceProvider>
        </body>
      </html>
    </>
  );
}
