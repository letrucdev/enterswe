// Adapted from the blog of the Fumadocs CLI: https://fumadocs.dev/docs/integrations/blog
import { blogRoute } from '@/lib/shared';
import { allTracks, type Track } from '@/lib/tracks';
import { createGetUrl, type Page } from 'fumadocs-core/source';
import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

export const blogPageSchema = pageSchema.extend({
  title: z.string(),
  description: z.string(),
  date: z.iso.date().or(z.date()).transform((date) => new Date(date)),
  tags: z.array(z.string()).default([]),
  /** Posts with the same series name link to each other, oldest first. */
  series: z.string().optional(),
  /** Tracks to go on with after the post. */
  tracks: z.array(z.enum(allTracks.map((track) => track.id))).default([]),
  /** Hidden on production. */
  draft: z.boolean().default(false),
});

export interface BlogTag {
  name: string;
  slug: string;
  url: string;
}

export interface BlogPost {
  url: string;
  title: string;
  description: string;
  date: Date;
  draft: boolean;
  series?: string;
  tags: BlogTag[];
  tracks: Track[];
}

type BlogPage = Pick<Page<undefined, z.output<typeof blogPageSchema>>, 'url' | 'data'>;

const getBlogUrl = createGetUrl(blogRoute);

function toTag(name: string): BlogTag {
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  return { name, slug, url: getBlogUrl(['tags', slug]) };
}

/** Newest first. */
export function getPosts(pages: BlogPage[]): BlogPost[] {
  return pages
    .map(({ url, data }) => ({
      url,
      title: data.title,
      description: data.description,
      date: data.date,
      draft: data.draft,
      series: data.series,
      tags: data.tags.map(toTag),
      tracks: allTracks.filter((track) => data.tracks.includes(track.id)),
    }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

interface FoundPost {
  post: BlogPost;
  newer?: BlogPost;
  older?: BlogPost;
  /** Empty when the post has no series. */
  series: BlogPost[];
}

export function findPost(posts: BlogPost[], url: string): FoundPost | undefined {
  const index = posts.findIndex((post) => post.url === url);
  if (index === -1) return;
  const post = posts[index];
  const series = post.series ? posts.filter((other) => other.series === post.series).reverse() : [];
  return { post, newer: posts[index - 1], older: posts[index + 1], series };
}

/** Most used first. */
export function getTags(posts: BlogPost[]) {
  const tags = new Map<string, BlogTag & { count: number }>();
  for (const tag of posts.flatMap((post) => post.tags)) {
    const known = tags.get(tag.slug);
    if (known) known.count++;
    else tags.set(tag.slug, { ...tag, count: 1 });
  }
  return [...tags.values()].sort((a, b) => b.count - a.count);
}
