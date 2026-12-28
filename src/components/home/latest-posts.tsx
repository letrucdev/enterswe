import { PostList } from '@/components/blog';
import { blogRoute } from '@/lib/shared';
import { blogPosts } from '@/lib/source';
import Link from 'next/link';

const MAX_POSTS = 3;

export function LatestPosts() {
  if (blogPosts.length === 0) return null;
  return (
    <section>
      <div className="mt-24 mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Bài mới trên blog</h2>
        <Link href={blogRoute} className="text-sm underline underline-offset-4">Xem tất cả bài viết</Link>
      </div>
      <PostList posts={blogPosts.slice(0, MAX_POSTS)} headingLevel="h3" />
    </section>
  );
}
