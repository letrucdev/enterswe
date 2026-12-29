import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { NewsCredit, NewsItems } from '@/components/news';
import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { pageParams } from '@/lib/route-site';
import { formatDate } from '@/lib/dates';
import { createMetadata } from '@/lib/metadata';
import { summarizeNews } from '@/lib/news';
import { getNewsImageUrl, newsRoute } from '@/lib/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

async function getDay(params: PageProps<'/[lang]/news/[date]'>['params']) {
  const site = await getCurrentSite();
  const { date } = await params;
  return { site, day: site.newsDays.find((day) => day.slug === date) ?? notFound() };
}

export default async function NewsDayPage({ params }: PageProps<'/[lang]/news/[date]'>) {
  const { site: { lang, t, href }, day } = await getDay(params);
  return (
    <div className={cn(COLUMN, COLUMN_PADDING, 'relative space-y-8 py-14 md:py-20')}>
      <header className="space-y-4">
        <Link href={href(newsRoute)} className="block w-fit text-sm text-fd-muted-foreground underline underline-offset-4 transition-colors hover:text-fd-foreground">{t.news.all}</Link>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{t.news.dayTitle(formatDate(lang, day.date))}</h1>
        <NewsCredit />
      </header>
      <NewsItems items={day.items} />
    </div>
  );
}

export const dynamicParams = false;

export const generateStaticParams = () => pageParams(({ newsDays }) => newsDays.map(({ slug }) => ({ date: slug })));

export async function generateMetadata({ params }: PageProps<'/[lang]/news/[date]'>): Promise<Metadata> {
  const { site, day: { date, items, slug } } = await getDay(params);
  return createMetadata(site, {
    title: site.t.news.dayMetaTitle(formatDate(site.lang, date)),
    description: summarizeNews(items),
    path: `${newsRoute}/${slug}`,
    image: getNewsImageUrl(slug),
  });
}
