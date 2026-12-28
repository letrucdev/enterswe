import { FilteredPosts } from '@/components/blog/filtered-posts';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { getTags } from '@/lib/blog';
import { cn } from '@/lib/cn';
import { createListMetadata } from '@/lib/metadata';
import { blogPosts } from '@/lib/source';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

const tags = getTags(blogPosts);

async function findTag(params: PageProps<'/blog/tags/[tag]'>['params']) {
  const slug = decodeURIComponent((await params).tag);
  return tags.find((tag) => tag.slug === slug) ?? notFound();
}

export default async function TagPage({ params, searchParams }: PageProps<'/blog/tags/[tag]'>) {
  const current = await findTag(params);
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-8 py-14 md:py-20')}>
      <h1 className="text-4xl font-semibold tracking-tight">Bài về {current.name}</h1>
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

export function generateStaticParams() {
  return tags.map((tag) => ({ tag: tag.slug }));
}

export async function generateMetadata({ params, searchParams }: PageProps<'/blog/tags/[tag]'>): Promise<Metadata> {
  const { name, url } = await findTag(params);
  return createListMetadata({ title: `Bài về ${name}`, description: `Các bài blog có nhãn ${name}.`, path: url }, await searchParams);
}
