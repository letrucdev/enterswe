import { PageImage } from '@/components/og';
import { renderOgImage } from '@/components/og/render';
import { getDocsHome, getDocsTrail } from '@/lib/docs-trail';
import { getRouteSite, pageParams } from '@/lib/route-site';
import { pageImageName } from '@/lib/shared';
import { findTrack } from '@/lib/tracks';
import { Map } from 'lucide-react';
import { notFound } from 'next/navigation';

export const revalidate = false;
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/[lang]/og/docs/[...slug]'>) {
  const site = await getRouteSite(params);
  const { slug } = await params;
  const page = site.source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  const { title, description } = page.data;
  const track = findTrack(site.groups, page.url);
  const field = site.groups.find(({ href }) => href === page.url);
  const trail = getDocsTrail(site, page.url);
  return renderOgImage(
    <PageImage
      trail={(trail.length > 0 ? trail : [getDocsHome(site)]).map(({ name }) => name)}
      title={title}
      description={description}
      icon={(track ?? field)?.icon ?? Map}
      note={track?.stack?.join(', ')}
    />,
  );
}

export const generateStaticParams = () => pageParams(({ source }) => source.getPages().map(({ slugs }) => ({ slug: [...slugs, pageImageName] })));
