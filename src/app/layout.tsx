import { Provider } from '@/components/provider';
import { appDescription, appName, blogFeedRoute } from '@/lib/shared';
import { siteUrl } from '@/lib/site-url';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: appName, template: `%s | ${appName}` },
  description: appDescription,
  alternates: { types: { 'application/rss+xml': [{ url: blogFeedRoute, title: `Blog của ${appName}` }] } },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
