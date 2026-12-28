import { formatDate } from '@/components/blog';
import { PageImage } from '@/components/og';
import { renderOgImage } from '@/components/og/render';
import { newsCredit } from '@/lib/shared';
import { newsDays } from '@/lib/source';
import { Newspaper } from 'lucide-react';
import { notFound } from 'next/navigation';

export const revalidate = false;
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/news/[date]'>) {
  const { date: slug } = await params;
  const day = newsDays.find((other) => other.slug === slug);
  if (!day) notFound();

  const [first, ...others] = day.items;
  const description = others.length > 0 ? `${first.title}, và ${others.length} tin khác.` : first.title;
  return renderOgImage(<PageImage trail={['Tin tức']} title={`Tin ngày ${formatDate(day.date)}`} description={description} icon={Newspaper} note={newsCredit} />);
}

export function generateStaticParams() {
  return newsDays.map((day) => ({ date: day.slug }));
}
