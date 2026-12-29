import { PageImage } from '@/components/og';
import { renderOgImage } from '@/components/og/render';
import { formatDate } from '@/lib/dates';
import { getRouteSite, pageParams } from '@/lib/route-site';
import { blogAuthor } from '@/lib/shared';
import { PenLine } from 'lucide-react';
import { notFound } from 'next/navigation';

export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/[lang]/og/blog/[slug]'>) {
  const { lang, t, blogSource } = await getRouteSite(params);
  const page = blogSource.getPage([(await params).slug]);
  if (!page) notFound();

  const { title, description, date } = page.data;
  return renderOgImage(<PageImage trail={[t.client.blog]} title={title} description={description} icon={PenLine} note={`${blogAuthor.name}, ${formatDate(lang, date)}`} />);
}

// Drafts are left out at build time, a request must not render them.
export const dynamicParams = false;

export const generateStaticParams = () => pageParams(({ blogSource }) => blogSource.getPages().map(({ slugs }) => ({ slug: slugs[0] })));
