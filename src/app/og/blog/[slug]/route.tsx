import { appName } from '@/lib/shared';
import { blogSource } from '@/lib/source';
import { generateOGImage } from 'fumadocs-ui/og';
import { notFound } from 'next/navigation';

export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/blog/[slug]'>) {
  const page = blogSource.getPage([(await params).slug]);
  if (!page) notFound();

  return generateOGImage({ title: page.data.title, description: page.data.description, site: appName });
}

// Drafts are left out at build time, a request must not render them.
export const dynamicParams = false;

export function generateStaticParams() {
  return blogSource.getPages().map((page) => ({ slug: page.slugs[0] }));
}
