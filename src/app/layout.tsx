import { Provider } from '@/components/provider';
import { feedLinks, siteImage, siteOpenGraph } from '@/lib/metadata';
import { appDescription, appName } from '@/lib/shared';
import { siteUrl } from '@/lib/site-url';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: appName, template: `%s | ${appName}` },
  description: appDescription,
  alternates: { types: feedLinks },
  openGraph: { ...siteOpenGraph, images: siteImage },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Provider>{children}</Provider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
