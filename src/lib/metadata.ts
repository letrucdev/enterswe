import { isFiltered, listUrl, parseFilter, type SearchParams } from '@/lib/list-filter';
import { appName, blogFeedRoute, siteImageRoute } from '@/lib/shared';
import type { Metadata } from 'next';

export const OG_SIZE = { width: 1200, height: 630 };

export const feedLinks = { 'application/rss+xml': [{ url: blogFeedRoute, title: `Blog của ${appName}` }] };

/** The part of Open Graph that is the same on every page. */
export const siteOpenGraph = { type: 'website', siteName: appName, locale: 'vi_VN' } as const;

export const getOgImage = (url: string, alt: string) => ({ url, alt, ...OG_SIZE });

export const siteImage = getOgImage(siteImageRoute, `${appName}: Bước vào thế giới Software Engineering`);

interface PageInfo {
  title: string;
  description: string;
  path: string;
  /** Without one, the page shares the image of the site. */
  image?: string;
  article?: { publishedTime: string; authors: string };
}

/** Next.js replaces `openGraph` and `alternates` of the layout as a whole, so every page needs all of their fields. */
export function createMetadata({ title, description, path, image, article }: PageInfo): Metadata {
  const images = image ? getOgImage(image, title) : siteImage;
  return {
    title,
    description,
    alternates: { canonical: path, types: feedLinks },
    openGraph: { ...siteOpenGraph, title, description, url: path, images, ...(article && { type: 'article', ...article }) },
  };
}

/** Each page of a list is its own canonical. Search results and filtered lists stay out of search engines. */
export function createListMetadata(info: PageInfo, params: SearchParams, filteredByTopic = false): Metadata {
  const filter = parseFilter(params);
  const metadata = createMetadata({ ...info, path: listUrl(info.path, { page: filter.page }) });
  if (!filteredByTopic && !isFiltered(filter)) return metadata;
  return { ...metadata, alternates: { types: feedLinks }, robots: { index: false, follow: true } };
}
