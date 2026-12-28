import { blogRoute } from '@/lib/shared';
import { absoluteUrl } from '@/lib/site-url';
import { blogPosts, source } from '@/lib/source';
import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl('/') },
    { url: absoluteUrl(blogRoute), lastModified: blogPosts[0]?.date },
    ...source.getPages().map((page) => ({ url: absoluteUrl(page.url) })),
    ...blogPosts.map((post) => ({ url: absoluteUrl(post.url), lastModified: post.date })),
  ];
}
