import { PageImage } from '@/components/og';
import { renderOgImage } from '@/components/og/render';
import { formatDate } from '@/lib/dates';
import { getRouteSite, pageParams } from '@/lib/route-site';
import { blogAuthor } from '@/lib/shared';
import { Newspaper } from 'lucide-react';
import { notFound } from 'next/navigation';

export const revalidate = false;
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/[lang]/og/news/[date]'>) {
  const { lang, t, newsDays } = await getRouteSite(params);
  const { date: slug } = await params;
  const day = newsDays.find((other) => other.slug === slug);
  if (!day) notFound();

  const [first, ...others] = day.items;
  return renderOgImage(<PageImage trail={[t.client.news]} title={t.news.dayTitle(formatDate(lang, day.date))} description={t.news.andOthers(first.title, others.length)} icon={Newspaper} note={t.news.credit(blogAuthor.name)} />);
}

export const generateStaticParams = () => pageParams(({ newsDays }) => newsDays.map(({ slug }) => ({ date: slug })));
