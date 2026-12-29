import { Provider } from '@/components/provider';
import { LanguageOffer } from '@/components/shell/language-offer';
import { getCurrentSite } from '@/lib/current-site';
import { languages, openLanguages } from '@/lib/languages';
import { createDefaultMetadata } from '@/lib/metadata';
import { languageParams } from '@/lib/route-site';
import { getMissingPaths } from '@/lib/site';
import { siteUrl } from '@/lib/site-url';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import '../global.css';

export async function generateMetadata(): Promise<Metadata> {
  return { metadataBase: new URL(siteUrl), ...createDefaultMetadata(await getCurrentSite()) };
}

// Any other first segment is a page that does not exist.
export const dynamicParams = false;
export const generateStaticParams = languageParams;

export default async function Layout({ children }: LayoutProps<'/[lang]'>) {
  const site = await getCurrentSite();
  const { lang, t, openTracks } = site;
  return (
    <html lang={languages[lang].tag} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Provider
          site={{ lang, t: t.client, tracks: t.tracks, openTracks, openLanguages, missing: getMissingPaths(site) }}
          translations={t.fumadocs}
        >
          {children}
          <LanguageOffer />
        </Provider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
