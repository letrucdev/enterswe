import { ListFilterBar, Pagination, ResultCount } from '@/components/list-filter';
import type { BlogPost, BlogTag, getTags } from '@/lib/blog';
import { getCurrentSite } from '@/lib/current-site';
import { isFiltered, isInRange, listUrl, matchesText, paginate, parseFilter, type SearchParams } from '@/lib/list-filter';
import { blogRoute } from '@/lib/shared';
import { PostList, TagFilter } from '.';

interface FilteredPostsProps {
  posts: BlogPost[];
  tags: ReturnType<typeof getTags>;
  current?: BlogTag;
  searchParams: Promise<SearchParams>;
}

export async function FilteredPosts({ posts, tags, current, searchParams }: FilteredPostsProps) {
  const { t, href, blogSource } = await getCurrentSite();
  const filter = parseFilter(await searchParams);
  const { q, from, to } = filter;
  const path = current?.url ?? href(blogRoute);

  const inRange = posts.filter((post) => isInRange(post.date, filter));
  const texts = q ? await Promise.all(inRange.map((post) => blogSource.getPages().find(({ url }) => url === post.url)?.data.getText('processed') ?? '')) : [];
  const found = inRange.filter((post, index) =>
    !q || matchesText([post.title, post.description, ...post.tags.map(({ name }) => name), texts[index]], q),
  );
  const { items, page, pages, total } = paginate(found, filter.page);

  return (
    <>
      <ListFilterBar path={path} filter={filter} placeholder={t.blog.searchHint} />
      <TagFilter tags={tags} current={current?.slug} getHref={(url) => listUrl(url, { q, from, to })} />
      {isFiltered(filter) && <ResultCount clearHref={path}>{t.blog.found(total)}</ResultCount>}
      {items.length > 0 && <PostList posts={items} />}
      <Pagination page={page} pages={pages} getHref={(number) => listUrl(path, { q, from, to, page: number })} />
    </>
  );
}
