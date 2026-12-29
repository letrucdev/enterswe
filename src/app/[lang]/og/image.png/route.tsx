import { SiteImage } from '@/components/og';
import { renderOgImage } from '@/components/og/render';
import { getRouteSite, languageParams } from '@/lib/route-site';

export const revalidate = false;
export const dynamicParams = false;
export const generateStaticParams = languageParams;

export async function GET(_req: Request, { params }: RouteContext<'/[lang]/og/image.png'>) {
  const { t, groups } = await getRouteSite(params);
  return renderOgImage(<SiteImage lines={t.site.imageLines} groups={groups} />);
}
