import { PostDate } from '@/components/blog';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { ChipNav, ListFilterBar, Pagination, ResultCount } from '@/components/list-filter';
import { NewsCredit, NewsDayList, NewsItems } from '@/components/news';
import { StockTickers } from '@/components/news/stock-tickers';
import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { isFiltered, isInRange, listUrl, matchesText, paginate, parseFilter, type ListFilter } from '@/lib/list-filter';
import { createListMetadata } from '@/lib/metadata';
import { newsTopicParam, newsTopics, type NewsTopic } from '@/lib/news';
import { newsRoute } from '@/lib/shared';
import type { Metadata } from 'next';
import Link from 'next/link';

export async function generateMetadata({ searchParams }: PageProps<'/[lang]/news'>): Promise<Metadata> {
  const params = await searchParams;
  const topic = newsTopicParam.parse(params.topic);
  const site = await getCurrentSite();
  const { title, description } = site.t.news;
  return createListMetadata(site, { title, description, path: newsRoute }, params, topic !== undefined);
}

export default async function NewsPage({ searchParams }: PageProps<'/[lang]/news'>) {
  const { t, href, newsDays } = await getCurrentSite();
  const params = await searchParams;
  const filter = parseFilter(params);
  const topic = newsTopicParam.parse(params.topic);
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-10 py-14 md:py-20')}>
      <header>
        <h1 className="text-4xl font-semibold tracking-tight">{t.client.news}</h1>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">{t.news.description}</p>
      </header>
      <StockTickers />
      {newsDays.length > 0 ? (
        <>
          <div className="space-y-4">
            <ListFilterBar path={href(newsRoute)} filter={filter} keep={{ topic }} placeholder={t.news.searchHint} />
            <TopicFilter filter={filter} current={topic} />
          </div>
          {topic || isFiltered(filter) ? <FoundNews filter={filter} topic={topic} /> : <NewsByDay page={filter.page} />}
        </>
      ) : (
        <p className="border border-dashed p-6 text-fd-muted-foreground">{t.news.empty}</p>
      )}
    </div>
  );
}

async function TopicFilter({ filter: { q, from, to }, current }: { filter: ListFilter; current?: NewsTopic }) {
  const { t, href } = await getCurrentSite();
  const getHref = (topic?: string) => listUrl(href(newsRoute), { topic, q, from, to });
  return (
    <ChipNav
      label={t.news.filterByTopic}
      chips={[
        { name: t.filter.all, href: getHref(), active: !current },
        ...newsTopics.map((topic) => ({ name: t.news.topics[topic], href: getHref(topic), active: topic === current })),
      ]}
    />
  );
}

async function FoundNews({ filter, topic }: { filter: ListFilter; topic?: NewsTopic }) {
  const { t, href, newsDays } = await getCurrentSite();
  const { q, from, to } = filter;
  const found = newsDays
    .filter((day) => isInRange(day.date, filter))
    .flatMap((day) => day.items.map((item) => ({ ...item, day })))
    .filter((item) => !topic || item.topic === topic)
    .filter((item) => !q || matchesText([item.title, item.summary, t.news.topics[item.topic], ...item.sources.map(({ name }) => name)], q));
  const { items, page, pages, total } = paginate(found, filter.page);
  return (
    <section aria-label={t.news.results} className="space-y-4">
      <ResultCount clearHref={href(newsRoute)}>{t.news.found(total)}</ResultCount>
      {items.length > 0 && <><NewsCredit /><NewsItems items={items} /></>}
      <Pagination page={page} pages={pages} getHref={(number) => listUrl(href(newsRoute), { topic, q, from, to, page: number })} />
    </section>
  );
}

async function NewsByDay({ page: requested }: { page: number }) {
  const { t, href, newsDays } = await getCurrentSite();
  const [latest, ...earlier] = newsDays;
  const { items: days, page, pages } = paginate(earlier, requested);
  return (
    <>
      {page === 1 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            <Link href={latest.url} className="underline-offset-4 hover:underline"><PostDate date={latest.date} /></Link>
          </h2>
          <NewsCredit />
          <NewsItems items={latest.items} headingLevel="h3" />
        </section>
      )}
      {days.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">{t.news.earlier}</h2>
          <NewsDayList days={days} />
          <Pagination page={page} pages={pages} getHref={(number) => listUrl(href(newsRoute), { page: number })} />
        </section>
      )}
    </>
  );
}
