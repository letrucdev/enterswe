import type { BlogPost, BlogTag, getTags } from '@/lib/blog';
import { cn } from '@/lib/cn';
import { blogRoute } from '@/lib/shared';
import { getTrackUrl, type Track } from '@/lib/tracks';
import Link from 'next/link';
import { LinkCell, LinkGrid } from '../lesson';

const dateFormat = new Intl.DateTimeFormat('vi', { dateStyle: 'long', timeZone: 'UTC' });

export const formatDate = (date: Date) => dateFormat.format(date);

export function PostDate({ date, className }: { date: Date; className?: string }) {
  return <time dateTime={date.toISOString()} className={className}>{formatDate(date)}</time>;
}

export function DraftMark() {
  return <span className="border border-dashed px-1.5 py-0.5 text-xs font-normal text-fd-muted-foreground">Bản nháp</span>;
}

const TAG = 'inline-flex min-h-8 items-center gap-2 border px-2.5 text-sm transition-colors hover:bg-fd-accent';

export function PostTags({ tags }: { tags: BlogTag[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => <li key={tag.slug}><Link href={tag.url} className={TAG}>{tag.name}</Link></li>)}
    </ul>
  );
}

export function TagFilter({ tags, current }: { tags: ReturnType<typeof getTags>; current?: string }) {
  if (tags.length === 0) return null;
  const items = [{ slug: undefined, name: 'Tất cả', url: blogRoute, count: undefined }, ...tags];
  return (
    <nav aria-label="Lọc theo nhãn">
      <ul className="flex flex-wrap gap-2">
        {items.map((tag) => {
          const active = tag.slug === current;
          return (
            <li key={tag.url}>
              <Link
                href={tag.url}
                aria-current={active ? 'page' : undefined}
                className={cn(TAG, active && 'border-fd-primary bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary')}
              >
                {tag.name}
                {tag.count && <span className={cn('text-xs', !active && 'text-fd-muted-foreground')}>{tag.count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function PostList({ posts, headingLevel: Heading = 'h2' }: { posts: BlogPost[]; headingLevel?: 'h2' | 'h3' }) {
  return (
    <ul className="divide-y border-y">
      {posts.map((post) => (
        <li key={post.url} className="relative grid gap-x-8 gap-y-2 py-6 transition-colors hover:bg-fd-accent md:grid-cols-[11rem_minmax(0,1fr)] md:px-4">
          <PostDate date={post.date} className="text-sm leading-7 text-fd-muted-foreground" />
          <div className="min-w-0">
            <Heading className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium">
              <Link href={post.url} className="after:absolute after:inset-0">{post.title}</Link>
              {post.draft && <DraftMark />}
            </Heading>
            <p className="mt-1 max-w-2xl text-pretty text-fd-muted-foreground">{post.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SeriesList({ name, posts, current }: { name: string; posts: BlogPost[]; current: string }) {
  return (
    <nav aria-label={`Chuỗi bài ${name}`} className="border p-5">
      <p className="font-medium">Chuỗi bài: {name}</p>
      <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-sm text-fd-muted-foreground">
        {posts.map((post) => (
          <li key={post.url}>
            {post.url === current ? (
              <span aria-current="page" className="text-fd-foreground">{post.title}</span>
            ) : (
              <Link href={post.url} className="underline underline-offset-4 transition-colors hover:text-fd-foreground">{post.title}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function RelatedTracks({ tracks }: { tracks: Track[] }) {
  if (tracks.length === 0) return null;
  return (
    <section>
      <h2 className="text-lg font-medium">Học tiếp</h2>
      <LinkGrid>
        {tracks.map((track) => (
          <LinkCell key={track.id} href={getTrackUrl(track)} title={track.title}>{track.summary}</LinkCell>
        ))}
      </LinkGrid>
    </section>
  );
}

export function PostNav({ newer, older }: { newer?: BlogPost; older?: BlogPost }) {
  if (!newer && !older) return null;
  return (
    <nav aria-label="Bài khác" className="grid gap-3 sm:grid-cols-2">
      {older && <PostNavLink post={older} label="Bài cũ hơn" />}
      {newer && <PostNavLink post={newer} label="Bài mới hơn" className="sm:col-start-2" />}
    </nav>
  );
}

function PostNavLink({ post, label, className }: { post: BlogPost; label: string; className?: string }) {
  return (
    <Link href={post.url} className={cn('border p-5 transition-colors hover:bg-fd-accent', className)}>
      <span className="block text-sm text-fd-muted-foreground">{label}</span>
      <span className="mt-1 block font-medium">{post.title}</span>
    </Link>
  );
}
