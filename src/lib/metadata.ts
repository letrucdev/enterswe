import { languages } from '@/lib/languages';
import { isFiltered, listUrl, parseFilter, type SearchParams } from '@/lib/list-filter';
import { appName, blogFeedRoute, siteImageRoute } from '@/lib/shared';
import { getAlternates, type Site } from '@/lib/site';
import type { Metadata } from 'next';

export const OG_SIZE = { width: 1200, height: 630 };

const getFeedLinks = ({ t, href }: Site) => ({ 'application/rss+xml': [{ url: href(blogFeedRoute), title: t.blog.feedTitle(appName) }] });

/** The part of Open Graph that is the same on every page. */
const getSiteOpenGraph = ({ lang }: Site) => ({ type: 'website', siteName: appName, locale: languages[lang].openGraph }) as const;

const getOgImage = (url: string, alt: string) => ({ url, alt, ...OG_SIZE });

const getSiteImage = ({ t, href }: Site) => getOgImage(href(siteImageRoute), `${appName}: ${t.site.imageAlt}`);

/** For pages that do not have metadata of their own. */
export const createDefaultMetadata = (site: Site): Metadata => ({
  title: { default: appName, template: `%s | ${appName}` },
  description: site.t.site.description,
  alternates: { types: getFeedLinks(site) },
  openGraph: { ...getSiteOpenGraph(site), images: getSiteImage(site) },
});

interface PageInfo {
  title: string;
  description: string;
  /** Without the language. */
  path: string;
  /** Without one, the page shares the image of the site. */
  image?: string;
  article?: { publishedTime: string; authors: string };
}

/** Next.js replaces `openGraph` and `alternates` of the layout as a whole, so every page needs all of their fields. */
export function createMetadata(site: Site, { title, description, path, image, article }: PageInfo): Metadata {
  const images = image ? getOgImage(site.href(image), title) : getSiteImage(site);
  const url = site.href(path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: getAlternates(path), types: getFeedLinks(site) },
    openGraph: { ...getSiteOpenGraph(site), title, description, url, images, ...(article && { type: 'article', ...article }) },
  };
}

/** Each page of a list is its own canonical. Search results and filtered lists stay out of search engines. */
export function createListMetadata(site: Site, info: PageInfo, params: SearchParams, filteredByTopic = false): Metadata {
  const filter = parseFilter(params);
  // Lists can be of different length in each language, so only their first pages point to each other.
  const metadata = createMetadata(site, { ...info, path: listUrl(info.path, { page: filter.page }) });
  if (!filteredByTopic && !isFiltered(filter)) return metadata;
  return { ...metadata, alternates: { types: getFeedLinks(site) }, robots: { index: false, follow: true } };
}
