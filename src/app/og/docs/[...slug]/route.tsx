import { PageImage } from '@/components/og';
import { renderOgImage } from '@/components/og/render';
import { docsHome, getDocsTrail } from '@/lib/docs-trail';
import { getPageImageUrl } from '@/lib/shared';
import { source } from '@/lib/source';
import { findTrack, trackGroups } from '@/lib/tracks';
import { Map } from 'lucide-react';
import { notFound } from 'next/navigation';

export const revalidate = false;
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/docs/[...slug]'>) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  const { title, description } = page.data;
  const track = findTrack(page.url);
  const field = trackGroups.find(({ href }) => href === page.url);
  const trail = getDocsTrail(page.url);
  return renderOgImage(
    <PageImage
      trail={(trail.length > 0 ? trail : [docsHome]).map(({ name }) => name)}
      title={title}
      description={description}
      icon={(track ?? field)?.icon ?? Map}
      note={track?.stack}
    />,
  );
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    lang: page.locale,
    slug: getPageImageUrl(page).segments,
  }));
}
