import { openLanguages, splitPath } from '@/lib/languages';
import { blogRoute, newsRoute } from '@/lib/shared';
import { findSite, getAlternates } from '@/lib/site';
import { absoluteUrl } from '@/lib/site-url';
import type { MetadataRoute } from 'next';

/** The other languages of a page: https://developers.google.com/search/docs/specialty/international/localized-versions */
function getEntry(url: string, lastModified?: Date): MetadataRoute.Sitemap[number] {
  const alternates = getAlternates(splitPath(url).path);
  return {
    url: absoluteUrl(url),
    lastModified,
    ...(alternates && { alternates: { languages: Object.fromEntries(Object.entries(alternates).map(([tag, path]) => [tag, absoluteUrl(path)])) } }),
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return openLanguages.flatMap((lang) => {
    const { href, source, blogPosts, newsDays } = findSite(lang)!;
    return [
      getEntry(href('/')),
      // An empty blog is not indexed, see its page.
      ...(blogPosts.length > 0 ? [getEntry(href(blogRoute), blogPosts[0].date)] : []),
      getEntry(href(newsRoute), newsDays[0]?.date),
      ...source.getPages().map((page) => getEntry(page.url, page.data.lastModified)),
      ...blogPosts.map((post) => getEntry(post.url, post.date)),
      ...newsDays.map((day) => getEntry(day.url, day.date)),
    ];
  });
}
