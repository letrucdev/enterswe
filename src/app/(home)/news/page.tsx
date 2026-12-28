import { PostDate } from '@/components/blog';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { NewsCredit, NewsDayList, NewsItems } from '@/components/news';
import { StockTickers } from '@/components/news/stock-tickers';
import { cn } from '@/lib/cn';
import { newsDays } from '@/lib/source';
import type { Metadata } from 'next';

const description = 'Tin về AI, công cụ lập trình, framework và bảo mật, mỗi ngày tối đa bảy tin kèm nguồn.';

export const metadata: Metadata = { title: 'Tin tức', description };

export default function NewsPage() {
  const [latest, ...earlier] = newsDays;
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-10 py-14 md:py-20')}>
      <header>
        <h1 className="text-4xl font-semibold tracking-tight">Tin tức</h1>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">{description}</p>
      </header>
      <StockTickers />
      {latest ? (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight"><PostDate date={latest.date} /></h2>
          <NewsCredit />
          <NewsItems day={latest} headingLevel="h3" />
        </section>
      ) : (
        <p className="border border-dashed p-6 text-fd-muted-foreground">Chưa có tin nào.</p>
      )}
      {earlier.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Các ngày trước</h2>
          <NewsDayList days={earlier} />
        </section>
      )}
    </div>
  );
}
