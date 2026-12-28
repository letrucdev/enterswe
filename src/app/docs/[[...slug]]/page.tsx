import { TracingBeam } from '@/components/aceternity/tracing-beam';
import { JsonLd } from '@/components/json-ld';
import { getMDXComponents } from '@/components/mdx';
import { getArticleJsonLd } from '@/lib/article-json-ld';
import { docsHome, getDocsTitle, getDocsTrail } from '@/lib/docs-trail';
import { createMetadata } from '@/lib/metadata';
import { appDescription, getPageGithubUrl, getPageImageUrl, getPageMarkdownUrl } from '@/lib/shared';
import { absoluteUrl } from '@/lib/site-url';
import { source } from '@/lib/source';
import { findTrack } from '@/lib/tracks';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const markdownUrl = getPageMarkdownUrl(page);

  const breadcrumb = [docsHome, ...getDocsTrail(page.url), { name: page.data.title, url: page.url }].filter(({ url }) => url !== undefined);

  return (
    <DocsPage toc={toc} full={page.data.full} breadcrumb={{ enabled: false }}>
      {page.url !== docsHome.url && (
        <JsonLd
          data={{
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumb.map(({ name, url = '' }, index) => ({ '@type': 'ListItem', position: index + 1, name, item: absoluteUrl(url) })),
          }}
        />
      )}
      {findTrack(page.url) && (
        <JsonLd
          data={getArticleJsonLd({
            type: 'Article',
            title: page.data.title,
            description: page.data.description,
            path: page.url,
            image: getPageImageUrl(page).url,
            dateModified: page.data.lastModified,
          })}
        />
      )}
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row flex-wrap items-center gap-2 border-b pt-2 pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={getPageGithubUrl(page)} />
      </div>
      <TracingBeam>
        <DocsBody>
          <MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />
        </DocsBody>
      </TracingBeam>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return createMetadata({
    title: page.data.seoTitle ?? getDocsTitle(page.data.title, getDocsTrail(page.url)),
    description: page.data.description ?? appDescription,
    path: page.url,
    image: getPageImageUrl(page).url,
  });
}
