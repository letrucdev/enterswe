import { formatDate, PostDate } from '@/components/blog';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { NewsCredit, NewsItems } from '@/components/news';
import { cn } from '@/lib/cn';
import { createMetadata } from '@/lib/metadata';
import { summarizeNews } from '@/lib/news';
import { getNewsImageUrl, newsRoute } from '@/lib/shared';
import { newsDays } from '@/lib/source';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

async function getDay(params: PageProps<'/news/[date]'>['params']) {
  const { date } = await params;
  return newsDays.find((day) => day.slug === date) ?? notFound();
}

export default async function NewsDayPage({ params }: PageProps<'/news/[date]'>) {
  const day = await getDay(params);
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-8 py-14 md:py-20')}>
      <header className="space-y-4">
        <Link href={newsRoute} className="block w-fit text-sm text-fd-muted-foreground underline underline-offset-4 transition-colors hover:text-fd-foreground">Tất cả tin tức</Link>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Tin ngày <PostDate date={day.date} /></h1>
        <NewsCredit />
      </header>
      <NewsItems items={day.items} />
    </div>
  );
}

export const dynamicParams = false;

export function generateStaticParams() {
  return newsDays.map((day) => ({ date: day.slug }));
}

export async function generateMetadata({ params }: PageProps<'/news/[date]'>): Promise<Metadata> {
  const { date, items, slug, url } = await getDay(params);
  return createMetadata({
    title: `Tin công nghệ ngày ${formatDate(date)}`,
    description: summarizeNews(items),
    path: url,
    image: getNewsImageUrl(slug),
  });
}
