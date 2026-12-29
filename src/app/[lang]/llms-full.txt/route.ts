import { getRouteSite, languageParams } from '@/lib/route-site';

export const revalidate = false;
export const dynamicParams = false;
export const generateStaticParams = languageParams;

export async function GET(_req: Request, { params }: RouteContext<'/[lang]/llms-full.txt'>) {
  const { docsLlms } = await getRouteSite(params);
  return (await docsLlms.serve('/llms-full.txt'))!;
}
