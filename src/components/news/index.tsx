import { PostDate } from '@/components/blog';
import { getCurrentSite } from '@/lib/current-site';
import type { NewsDay, NewsItem } from '@/lib/news';
import { blogAuthor } from '@/lib/shared';
import ExternalLink from 'fumadocs-core/link';
import Link from 'next/link';

export async function NewsCredit() {
  const { t } = await getCurrentSite();
  return <p className="text-sm text-fd-muted-foreground">{t.news.credit(blogAuthor.name)}.</p>;
}

/** A story outside the page of its day, where the date has to be shown. */
export interface DatedNewsItem extends NewsItem {
  day?: NewsDay;
}

export async function NewsItems({ items, headingLevel: Heading = 'h2' }: { items: DatedNewsItem[]; headingLevel?: 'h2' | 'h3' }) {
  const { t } = await getCurrentSite();
  return (
    <ol className="divide-y border-y">
      {items.map((item) => (
        <li key={`${item.day?.slug} ${item.title}`} className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[11rem_minmax(0,1fr)] md:px-4">
          <div className="text-sm leading-7 text-fd-muted-foreground">
            {item.day && <Link href={item.day.url} className="block w-fit text-fd-foreground underline underline-offset-4"><PostDate date={item.day.date} /></Link>}
            <p>{t.news.topics[item.topic]}</p>
          </div>
          <div className="min-w-0 max-w-2xl">
            <Heading className="text-lg font-medium text-balance">{item.title}</Heading>
            <p className="mt-2 leading-7 text-pretty">{item.summary}</p>
            <p className="mt-3 text-sm text-fd-muted-foreground">
              {t.news.sources}{' '}
              {item.sources.map(({ url, name }, index) => (
                <span key={url}>
                  {index > 0 && ', '}
                  <ExternalLink href={url} className="text-fd-foreground underline underline-offset-4">{name}</ExternalLink>
                </span>
              ))}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function NewsDayList({ days }: { days: NewsDay[] }) {
  return (
    <ul className="divide-y border-y">
      {days.map((day) => (
        <li key={day.slug} className="relative grid gap-x-8 gap-y-1 py-4 transition-colors hover:bg-fd-accent md:grid-cols-[11rem_minmax(0,1fr)] md:px-4">
          <Link href={day.url} className="text-sm leading-7 font-medium after:absolute after:inset-0"><PostDate date={day.date} /></Link>
          <p className="min-w-0 text-pretty text-fd-muted-foreground">{day.items.map(({ title }) => title).join('. ')}</p>
        </li>
      ))}
    </ul>
  );
}
