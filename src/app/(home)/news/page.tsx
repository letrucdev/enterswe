import { PostDate } from '@/components/blog';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { ChipNav, ListFilterBar, Pagination, ResultCount } from '@/components/list-filter';
import { NewsCredit, NewsDayList, NewsItems } from '@/components/news';
import { StockTickers } from '@/components/news/stock-tickers';
import { cn } from '@/lib/cn';
import { isFiltered, isInRange, listUrl, matchesText, paginate, parseFilter, type ListFilter } from '@/lib/list-filter';
import { createListMetadata } from '@/lib/metadata';
import { newsTopicParam, newsTopics, type NewsItem } from '@/lib/news';
import { newsRoute } from '@/lib/shared';
import { newsDays } from '@/lib/source';
import type { Metadata } from 'next';
import Link from 'next/link';

const description = 'Tin mới về AI, công cụ lập trình, framework và bảo mật.';

export async function generateMetadata({ searchParams }: PageProps<'/news'>): Promise<Metadata> {
  const params = await searchParams;
  const topic = newsTopicParam.parse(params.topic);
  return createListMetadata({ title: 'Tin công nghệ, AI và lập trình', description, path: newsRoute }, params, topic !== undefined);
}

type Topic = NewsItem['topic'];

export default async function NewsPage({ searchParams }: PageProps<'/news'>) {
  const params = await searchParams;
  const filter = parseFilter(params);
  const topic = newsTopicParam.parse(params.topic);
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-10 py-14 md:py-20')}>
      <header>
        <h1 className="text-4xl font-semibold tracking-tight">Tin tức</h1>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">{description}</p>
      </header>
      <StockTickers />
      {newsDays.length > 0 ? (
        <>
          <div className="space-y-4">
            <ListFilterBar path={newsRoute} filter={filter} keep={{ topic }} placeholder="Tiêu đề, nội dung, nguồn" />
            <TopicFilter filter={filter} current={topic} />
          </div>
          {topic || isFiltered(filter) ? <FoundNews filter={filter} topic={topic} /> : <NewsByDay page={filter.page} />}
        </>
      ) : (
        <p className="border border-dashed p-6 text-fd-muted-foreground">Chưa có tin nào.</p>
      )}
    </div>
  );
}

function TopicFilter({ filter: { q, from, to }, current }: { filter: ListFilter; current?: Topic }) {
  const getHref = (topic?: string) => listUrl(newsRoute, { topic, q, from, to });
  return (
    <ChipNav
      label="Lọc theo chủ đề"
      chips={[
        { name: 'Tất cả', href: getHref(), active: !current },
        ...Object.entries(newsTopics).map(([topic, name]) => ({ name, href: getHref(topic), active: topic === current })),
      ]}
    />
  );
}

function FoundNews({ filter, topic }: { filter: ListFilter; topic?: Topic }) {
  const { q, from, to } = filter;
  const found = newsDays
    .filter((day) => isInRange(day.date, filter))
    .flatMap((day) => day.items.map((item) => ({ ...item, day })))
    .filter((item) => !topic || item.topic === topic)
    .filter((item) => !q || matchesText([item.title, item.summary, newsTopics[item.topic], ...item.sources.map(({ name }) => name)], q));
  const { items, page, pages, total } = paginate(found, filter.page);
  return (
    <section aria-label="Kết quả" className="space-y-4">
      <ResultCount clearHref={newsRoute}>{total > 0 ? `Tìm thấy ${total} tin.` : 'Không có tin nào khớp.'}</ResultCount>
      {items.length > 0 && <><NewsCredit /><NewsItems items={items} /></>}
      <Pagination page={page} pages={pages} getHref={(number) => listUrl(newsRoute, { topic, q, from, to, page: number })} />
    </section>
  );
}

function NewsByDay({ page: requested }: { page: number }) {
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
          <h2 className="text-2xl font-semibold tracking-tight">Các ngày trước</h2>
          <NewsDayList days={days} />
          <Pagination page={page} pages={pages} getHref={(number) => listUrl(newsRoute, { page: number })} />
        </section>
      )}
    </>
  );
}
