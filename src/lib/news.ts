import { newsRoute } from '@/lib/shared';
import { createGetUrl } from 'fumadocs-core/source';
import { z } from 'zod';
import { findNewsSource } from './news-sources';

export const newsTopics = {
  models: 'Model và giá API',
  tools: 'Công cụ AI cho lập trình',
  companies: 'Công ty và cổ phiếu AI',
  releases: 'Bản phát hành và bảo mật',
} as const;

const MAX_ITEMS = 7;
const MAX_SOURCES = 3;
const MAX_TITLE_LENGTH = 120;
const MAX_SUMMARY_LENGTH = 700;

const sourceSchema = z.url().transform((url, context) => {
  const source = findNewsSource(url);
  if (source) return { url, name: source.name, official: source.official };
  context.addIssue({ code: 'custom', message: `${url} is not in src/lib/news-sources.ts` });
  return z.NEVER;
});

const itemSchema = z
  .strictObject({
    title: z.string().min(1).max(MAX_TITLE_LENGTH),
    topic: z.enum(Object.keys(newsTopics) as (keyof typeof newsTopics)[]),
    summary: z.string().min(1).max(MAX_SUMMARY_LENGTH),
    sources: z.array(sourceSchema).min(1).max(MAX_SOURCES),
  })
  .refine(({ topic, sources }) => topic !== 'models' || sources.some(({ official }) => official), {
    path: ['sources'],
    message: 'News about models and prices needs an official source',
  });

export const newsFileSchema = z.strictObject({ items: z.array(itemSchema).min(1).max(MAX_ITEMS) });

/** An unknown topic in a link is ignored. */
export const newsTopicParam = z.enum(Object.keys(newsTopics) as (keyof typeof newsTopics)[]).optional().catch(undefined);

export type NewsItem = z.output<typeof itemSchema>;

export interface NewsDay {
  /** ISO date, also the name of the file and the last part of the URL. */
  slug: string;
  url: string;
  date: Date;
  items: NewsItem[];
}

/** Search engines cut longer descriptions. */
const MAX_DESCRIPTION_LENGTH = 160;

/** The first titles that fit, at least one. */
export function summarizeNews(items: NewsItem[]) {
  const [first, ...others] = items.map(({ title }) => title);
  let summary = first;
  for (const title of others) {
    const longer = `${summary}. ${title}`;
    if (longer.length > MAX_DESCRIPTION_LENGTH) break;
    summary = longer;
  }
  return summary;
}

const getNewsUrl = createGetUrl(newsRoute);

/** Newest first. A file whose name is not a date breaks the build. */
export function getNewsDays(files: { path: string; items: NewsItem[] }[]): NewsDay[] {
  return files
    .map(({ path, items }) => {
      const slug = z.iso.date().parse(path.replace(/\.yaml$/, ''));
      return { slug, url: getNewsUrl([slug]), date: new Date(slug), items };
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}
