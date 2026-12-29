'use client';
import SearchDialog from '@/components/search';
import { SiteProvider, type ClientSiteData } from '@/components/site-context';
import { languages, localizePath, splitPath } from '@/lib/languages';
import { FrameworkProvider } from 'fumadocs-core/framework';
import { RootProvider } from 'fumadocs-ui/provider/base';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import type { ComponentProps, ReactNode } from 'react';

type Framework = ComponentProps<typeof FrameworkProvider>;

/**
 * A page of the default language is built as `/vi/docs` and opened as `/docs`. Everything reads the public URL here,
 * so the HTML from the server marks the same page as the browser.
 */
function usePublicPathname() {
  const { lang, path } = splitPath(usePathname());
  return localizePath(lang, path);
}

// The provider of Fumadocs for Next.js does the same, but always reads the path of `next/navigation`.
const framework = {
  usePathname: usePublicPathname,
  useRouter,
  useParams,
  Link: Link as Framework['Link'],
  Image: Image as Framework['Image'],
};

export function Provider({ site, translations, children }: { site: ClientSiteData; translations: Record<string, string>; children: ReactNode }) {
  return (
    <FrameworkProvider {...framework}>
      <SiteProvider data={site}>
        <RootProvider
          search={{ SearchDialog }}
          theme={{ defaultTheme: 'system', enableSystem: true }}
          i18n={{ locale: languages[site.lang].tag, translations }}
        >
          {children}
        </RootProvider>
      </SiteProvider>
    </FrameworkProvider>
  );
}
