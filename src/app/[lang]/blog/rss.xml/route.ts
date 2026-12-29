import { appName, blogFeedRoute, blogRoute } from '@/lib/shared';
import { languages } from '@/lib/languages';
import { getRouteSite, languageParams } from '@/lib/route-site';
import { absoluteUrl } from '@/lib/site-url';
import { Feed } from 'feed';

export const revalidate = false;
export const dynamicParams = false;
export const generateStaticParams = languageParams;

export async function GET(_req: Request, { params }: RouteContext<'/[lang]/blog/rss.xml'>) {
  const { lang, t, href, blogPosts } = await getRouteSite(params);
  const feed = new Feed({
    title: t.blog.feedTitle(appName),
    description: t.blog.feedDescription(appName),
    id: absoluteUrl(href(blogRoute)),
    link: absoluteUrl(href(blogRoute)),
    feedLinks: { rss: absoluteUrl(href(blogFeedRoute)) },
    language: languages[lang].tag,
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
