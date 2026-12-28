import { blogRoute, newsRoute } from '@/lib/shared';
import { absoluteUrl } from '@/lib/site-url';
import { blogPosts, newsDays, source } from '@/lib/source';
import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl('/') },
    // An empty blog is not indexed, see its page.
    ...(blogPosts.length > 0 ? [{ url: absoluteUrl(blogRoute), lastModified: blogPosts[0].date }] : []),
    { url: absoluteUrl(newsRoute), lastModified: newsDays[0]?.date },
    ...source.getPages().map((page) => ({ url: absoluteUrl(page.url), lastModified: page.data.lastModified })),
    ...blogPosts.map((post) => ({ url: absoluteUrl(post.url), lastModified: post.date })),
    ...newsDays.map((day) => ({ url: absoluteUrl(day.url), lastModified: day.date })),
  ];
}
