import { FilteredPosts } from '@/components/blog/filtered-posts';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { getTags } from '@/lib/blog';
import { cn } from '@/lib/cn';
import { createListMetadata } from '@/lib/metadata';
import { blogFeedRoute, blogRoute } from '@/lib/shared';
import { blogPosts } from '@/lib/source';
import type { Metadata } from 'next';

const description = 'Ghi chép về lập trình, công cụ và những gì học được khi làm dự án.';

export async function generateMetadata({ searchParams }: PageProps<'/blog'>): Promise<Metadata> {
  const metadata = createListMetadata({ title: 'Blog lập trình', description, path: blogRoute }, await searchParams);
  // Without posts there is nothing to find here yet.
  return blogPosts.length > 0 ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default function BlogIndex({ searchParams }: PageProps<'/blog'>) {
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-8 py-14 md:py-20')}>
      <header>
        <h1 className="text-4xl font-semibold tracking-tight">Blog</h1>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">
          {description} <a href={blogFeedRoute} className="whitespace-nowrap text-fd-foreground underline underline-offset-4">Theo dõi qua RSS</a>
        </p>
      </header>
      {blogPosts.length > 0 ? <FilteredPosts posts={blogPosts} tags={getTags(blogPosts)} searchParams={searchParams} /> : <p className="border border-dashed p-6 text-fd-muted-foreground">Chưa có bài viết nào.</p>}
    </div>
  );
}
