import { localizePath, openLanguages, splitPath } from '@/lib/languages';
import { getRouteSite } from '@/lib/route-site';
import { findSite } from '@/lib/site';

export const revalidate = false;
// other paths are 404s, never cached responses
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/[lang]/llms.mdx/[...path]'>) {
  const { lang, docsLlms } = await getRouteSite(params);
  const { path } = await params;
  return (await docsLlms.serve(localizePath(lang, `/${path.join('/')}`))) ?? new Response(null, { status: 404 });
}

export async function generateStaticParams() {
  const params: { lang: string; path: string[] }[] = [];
  for (const lang of openLanguages) {
    for (const file of await findSite(lang)!.docsLlms.files()) {
      // `/llms.txt` and `/llms-full.txt` have their own routes
      if (/^\/llms(-full)?\.txt$/.test(file)) continue;
      params.push({ lang, path: splitPath(decodeURI(file)).path.slice(1).split('/') });
    }
  }
  return params;
}
