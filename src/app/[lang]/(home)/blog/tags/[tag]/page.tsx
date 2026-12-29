import { FilteredPosts } from '@/components/blog/filtered-posts';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { getTags } from '@/lib/blog';
import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { pageParams } from '@/lib/route-site';
import { createListMetadata } from '@/lib/metadata';
import { blogRoute } from '@/lib/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

async function findTag(params: PageProps<'/[lang]/blog/tags/[tag]'>['params']) {
  const site = await getCurrentSite();
  const slug = decodeURIComponent((await params).tag);
  const tags = getTags(site.blogPosts);
  return { site, tags, current: tags.find((tag) => tag.slug === slug) ?? notFound() };
}

export default async function TagPage({ params, searchParams }: PageProps<'/[lang]/blog/tags/[tag]'>) {
  const { site: { t, blogPosts }, tags, current } = await findTag(params);
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-8 py-14 md:py-20')}>
      <h1 className="text-4xl font-semibold tracking-tight">{t.blog.tagTitle(current.name)}</h1>
      <FilteredPosts
        posts={blogPosts.filter((post) => post.tags.some((tag) => tag.slug === current.slug))}
        tags={tags}
        current={current}
        searchParams={searchParams}
      />
    </div>
  );
}

// Drafts are left out at build time, a request must not render them.
export const dynamicParams = false;

export const generateStaticParams = () => pageParams(({ blogPosts }) => getTags(blogPosts).map(({ slug }) => ({ tag: slug })));

export async function generateMetadata({ params, searchParams }: PageProps<'/[lang]/blog/tags/[tag]'>): Promise<Metadata> {
  const { site, current: { name, slug } } = await findTag(params);
  const { tagTitle, tagDescription } = site.t.blog;
  return createListMetadata(site, { title: tagTitle(name), description: tagDescription(name), path: `${blogRoute}/tags/${slug}` }, await searchParams);
}
