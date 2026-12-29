import { DraftMark, PostDate, PostNav, PostTags, RelatedTracks, SeriesList } from '@/components/blog';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { JsonLd } from '@/components/json-ld';
import { getMDXComponents } from '@/components/mdx';
import { getArticleJsonLd } from '@/lib/article-json-ld';
import { findPost } from '@/lib/blog';
import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { pageParams } from '@/lib/route-site';
import { createMetadata } from '@/lib/metadata';
import { blogAuthor, blogRoute, getPostImageUrl } from '@/lib/shared';
import ExternalLink from 'fumadocs-core/link';
import { InlineTOC } from 'fumadocs-ui/components/inline-toc';
import { TOCProvider, TOCScrollArea } from 'fumadocs-ui/components/toc';
import { TOCItem, TOCItems } from 'fumadocs-ui/components/toc/default';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

async function getPost(params: PageProps<'/[lang]/blog/[slug]'>['params']) {
  const site = await getCurrentSite();
  const page = site.blogSource.getPage([(await params).slug]);
  const found = page && findPost(site.blogPosts, page.url);
  return found ? { site, page, ...found } : notFound();
}

export default async function PostPage({ params }: PageProps<'/[lang]/blog/[slug]'>) {
  const { site, page, post, newer, older, series } = await getPost(params);
  const { lang, t, href, blogSource } = site;
  const { body: MDX, toc } = await page.data.load();

  return (
    <TOCProvider toc={toc}>
      <JsonLd
        data={getArticleJsonLd({
          type: 'BlogPosting',
          lang,
          title: post.title,
          description: post.description,
          path: post.url,
          image: href(getPostImageUrl(page.slugs[0])),
          datePublished: post.date,
        })}
      />
      <div className={cn(COLUMN, COLUMN_PADDING, 'relative grid gap-x-12 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_14rem]')}>
        <article className="post min-w-0 max-w-3xl space-y-8">
          <header className="space-y-4 border-b pb-8">
            <Link href={href(blogRoute)} className="block w-fit text-sm text-fd-muted-foreground underline underline-offset-4 transition-colors hover:text-fd-foreground">{t.blog.all}</Link>
            <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">{post.title}</h1>
            <p className="text-lg text-pretty text-fd-muted-foreground">{post.description}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <ExternalLink href={blogAuthor.url} className="font-medium underline-offset-4 hover:underline">{blogAuthor.name}</ExternalLink>
              <PostDate date={post.date} className="text-fd-muted-foreground" />
              {post.draft && <DraftMark />}
            </div>
            <PostTags tags={post.tags} />
          </header>
          {post.series && series.length > 1 && <SeriesList name={post.series} posts={series} current={post.url} />}
          {toc.length > 0 && <InlineTOC items={toc} className="lg:hidden" />}
          <div className="prose min-w-0">
            <MDX components={getMDXComponents(site, (Anchor) => createRelativeLink(blogSource, page, Anchor))} />
          </div>
          <RelatedTracks tracks={post.tracks} />
          <PostNav newer={newer} older={older} />
        </article>
        {toc.length > 0 && (
          <aside className="sticky top-[calc(var(--shell-header)+2rem)] h-fit max-lg:hidden" aria-label={t.blog.inThisPost}>
            <p className="mb-3 text-sm font-medium">{t.blog.inThisPost}</p>
            <TOCScrollArea className="max-h-[calc(100dvh-10rem)]">
              <TOCItems>
                {toc.map((item) => <TOCItem key={item.url} item={item} />)}
              </TOCItems>
            </TOCScrollArea>
          </aside>
        )}
      </div>
    </TOCProvider>
  );
}

// Drafts are left out at build time, a request must not render them.
export const dynamicParams = false;

export const generateStaticParams = () => pageParams(({ blogSource }) => blogSource.getPages().map(({ slugs }) => ({ slug: slugs[0] })));

export async function generateMetadata({ params }: PageProps<'/[lang]/blog/[slug]'>): Promise<Metadata> {
  const { site, page, post } = await getPost(params);
  return {
    ...createMetadata(site, {
      title: post.title,
      description: post.description,
      path: `${blogRoute}/${page.slugs[0]}`,
      image: getPostImageUrl(page.slugs[0]),
      article: { publishedTime: post.date.toISOString(), authors: blogAuthor.url },
    }),
    authors: blogAuthor,
  };
}
