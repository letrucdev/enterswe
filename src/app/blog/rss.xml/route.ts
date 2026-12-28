import { appName, blogFeedRoute, blogRoute } from '@/lib/shared';
import { absoluteUrl } from '@/lib/site-url';
import { blogPosts } from '@/lib/source';
import { Feed } from 'feed';

export const revalidate = false;

export function GET() {
  const feed = new Feed({
    title: `Blog của ${appName}`,
    description: `Bài viết mới trên blog của ${appName}.`,
    id: absoluteUrl(blogRoute),
    link: absoluteUrl(blogRoute),
    feedLinks: { rss: absoluteUrl(blogFeedRoute) },
    language: 'vi',
    updated: blogPosts[0]?.date,
  });

  for (const post of blogPosts) {
    const url = absoluteUrl(post.url);
    feed.addItem({
      id: url,
      link: url,
      title: post.title,
      description: post.description,
      date: post.date,
      category: post.tags.map(({ name }) => ({ name })),
    });
  }

  return new Response(feed.rss2(), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
