import { getRouteSite, languageParams } from '@/lib/route-site';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;
export const dynamicParams = false;
export const generateStaticParams = languageParams;

/** One index for each language, so readers only download and find their own. */
export async function GET(_req: Request, { params }: RouteContext<'/[lang]/api/search'>) {
  const { source } = await getRouteSite(params);
  return createFromSource(source).staticGET();
}
