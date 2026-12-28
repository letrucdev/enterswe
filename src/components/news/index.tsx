import { PostDate } from '@/components/blog';
import { newsTopics, type NewsDay } from '@/lib/news';
import { blogAuthor } from '@/lib/shared';
import Link from 'next/link';

export function NewsCredit() {
  return <p className="text-sm text-fd-muted-foreground">AI tổng hợp, {blogAuthor.name} duyệt.</p>;
}

export function NewsItems({ day, headingLevel: Heading = 'h2' }: { day: NewsDay; headingLevel?: 'h2' | 'h3' }) {
  return (
    <ol className="divide-y border-y">
      {day.items.map((item) => (
        <li key={item.title} className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[11rem_minmax(0,1fr)] md:px-4">
          <p className="text-sm leading-7 text-fd-muted-foreground">{newsTopics[item.topic]}</p>
          <div className="min-w-0 max-w-2xl">
            <Heading className="text-lg font-medium text-balance">{item.title}</Heading>
            <p className="mt-2 leading-7 text-pretty">{item.summary}</p>
            <p className="mt-3 text-sm text-fd-muted-foreground">
              Nguồn:{' '}
              {item.sources.map(({ url, name }, index) => (
                <span key={url}>
                  {index > 0 && ', '}
                  <a href={url} rel="noreferrer" className="text-fd-foreground underline underline-offset-4">{name}</a>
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
