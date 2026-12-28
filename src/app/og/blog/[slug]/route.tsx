import { formatDate } from '@/components/blog';
import { PageImage } from '@/components/og';
import { renderOgImage } from '@/components/og/render';
import { blogAuthor } from '@/lib/shared';
import { blogSource } from '@/lib/source';
import { PenLine } from 'lucide-react';
import { notFound } from 'next/navigation';

export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/blog/[slug]'>) {
  const page = blogSource.getPage([(await params).slug]);
  if (!page) notFound();

  const { title, description, date } = page.data;
  return renderOgImage(<PageImage trail={['Blog']} title={title} description={description} icon={PenLine} note={`${blogAuthor.name}, ${formatDate(date)}`} />);
}

// Drafts are left out at build time, a request must not render them.
export const dynamicParams = false;

export function generateStaticParams() {
  return blogSource.getPages().map((page) => ({ slug: page.slugs[0] }));
}
