import { FilteredPosts } from '@/components/blog/filtered-posts';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { getTags } from '@/lib/blog';
import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { createListMetadata } from '@/lib/metadata';
import { blogFeedRoute, blogRoute } from '@/lib/shared';
import type { Metadata } from 'next';

export async function generateMetadata({ searchParams }: PageProps<'/[lang]/blog'>): Promise<Metadata> {
  const site = await getCurrentSite();
  const { title, description } = site.t.blog;
  const metadata = createListMetadata(site, { title, description, path: blogRoute }, await searchParams);
  // Without posts there is nothing to find here yet.
  return site.blogPosts.length > 0 ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function BlogIndex({ searchParams }: PageProps<'/[lang]/blog'>) {
  const { t, href, blogPosts } = await getCurrentSite();
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-8 py-14 md:py-20')}>
      <header>
        <h1 className="text-4xl font-semibold tracking-tight">{t.client.blog}</h1>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">
          {t.blog.description} <a href={href(blogFeedRoute)} className="whitespace-nowrap text-fd-foreground underline underline-offset-4">{t.blog.follow}</a>
        </p>
      </header>
      {blogPosts.length > 0 ? <FilteredPosts posts={blogPosts} tags={getTags(blogPosts)} searchParams={searchParams} /> : <p className="border border-dashed p-6 text-fd-muted-foreground">{t.blog.empty}</p>}
    </div>
  );
}
