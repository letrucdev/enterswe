import type { BlogPost, BlogTag, getTags } from '@/lib/blog';
import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { formatDate } from '@/lib/dates';
import { blogRoute } from '@/lib/shared';
import { getTracks, getTrackUrl, type TrackId } from '@/lib/tracks';
import Link from 'next/link';
import { LinkCell, LinkGrid } from '../lesson';
import { CHIP, ChipNav } from '../list-filter';

export async function PostDate({ date, className }: { date: Date; className?: string }) {
  return <time dateTime={date.toISOString()} className={className}>{formatDate((await getCurrentSite()).lang, date)}</time>;
}

export async function DraftMark() {
  const { t } = await getCurrentSite();
  return <span className="border border-dashed px-1.5 py-0.5 text-xs font-normal text-fd-muted-foreground">{t.blog.draft}</span>;
}

export function PostTags({ tags }: { tags: BlogTag[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => <li key={tag.slug}><Link href={tag.url} className={CHIP}>{tag.name}</Link></li>)}
    </ul>
  );
}

interface TagFilterProps {
  tags: ReturnType<typeof getTags>;
  current?: string;
  /** Adds the search of the reader to the link of a tag. */
  getHref: (url: string) => string;
}

export async function TagFilter({ tags, current, getHref }: TagFilterProps) {
  const { t, href } = await getCurrentSite();
  if (tags.length === 0) return null;
  return (
    <ChipNav
      label={t.blog.filterByTag}
      chips={[
        { name: t.filter.all, href: getHref(href(blogRoute)), active: !current },
        ...tags.map(({ name, slug, url, count }) => ({ name, href: getHref(url), active: slug === current, count })),
      ]}
    />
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

export async function SeriesList({ name, posts, current }: { name: string; posts: BlogPost[]; current: string }) {
  const title = (await getCurrentSite()).t.blog.series(name);
  return (
    <nav aria-label={title} className="border p-5">
      <p className="font-medium">{title}</p>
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

export async function RelatedTracks({ tracks: ids }: { tracks: TrackId[] }) {
  const { t, groups } = await getCurrentSite();
  const tracks = getTracks(groups).filter(({ id }) => ids.includes(id));
  if (tracks.length === 0) return null;
  return (
    <section>
      <h2 className="text-lg font-medium">{t.blog.learnNext}</h2>
      <LinkGrid>
        {tracks.map((track) => (
          <LinkCell key={track.id} href={getTrackUrl(groups, track)} title={track.title}>{track.summary}</LinkCell>
        ))}
      </LinkGrid>
    </section>
  );
}

export async function PostNav({ newer, older }: { newer?: BlogPost; older?: BlogPost }) {
  const { t } = await getCurrentSite();
  if (!newer && !older) return null;
  return (
    <nav aria-label={t.blog.otherPosts} className="grid gap-3 sm:grid-cols-2">
      {older && <PostNavLink post={older} label={t.blog.older} />}
      {newer && <PostNavLink post={newer} label={t.blog.newer} className="sm:col-start-2" />}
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
