import { TracingBeam } from '@/components/aceternity/tracing-beam';
import { JsonLd } from '@/components/json-ld';
import { getMDXComponents } from '@/components/mdx';
import { getQuizTocItem, Quiz } from '@/components/quiz';
import { getArticleJsonLd } from '@/lib/article-json-ld';
import { getCurrentSite } from '@/lib/current-site';
import { pageParams } from '@/lib/route-site';
import { getDocsHome, getDocsTitle, getDocsTrail } from '@/lib/docs-trail';
import { languages, sourceLanguage, splitPath } from '@/lib/languages';
import { createMetadata } from '@/lib/metadata';
import { getPageGithubUrl, getPageImageUrl, getPageMarkdownUrl, getTranslationIssueUrl } from '@/lib/shared';
import { absoluteUrl } from '@/lib/site-url';
import { findTrack } from '@/lib/tracks';
import Link from 'fumadocs-core/link';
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

async function getPage({ params }: PageProps<'/[lang]/docs/[[...slug]]'>) {
  const site = await getCurrentSite();
  return { site, page: site.source.getPage((await params).slug) ?? notFound() };
}

export default async function Page(props: PageProps<'/[lang]/docs/[[...slug]]'>) {
  const { site, page } = await getPage(props);
  const { lang, t, href, source } = site;

  const { body: MDX, toc } = await page.data.load();
  const lesson = page.slugs.join('/');
  const pageToc = site.quizzes.has(lesson) ? [...toc, getQuizTocItem(t.client.quiz.heading)] : toc;
  const markdownUrl = href(getPageMarkdownUrl(splitPath(page.url).path));
  const docsHome = getDocsHome(site);
  const track = findTrack(site.groups, page.url);

  const breadcrumb = [docsHome, ...getDocsTrail(site, page.url), { name: page.data.title, url: page.url }].filter(({ url }) => url !== undefined);

  return (
    <DocsPage toc={pageToc} full={page.data.full} breadcrumb={{ enabled: false }}>
      {page.url !== docsHome.url && (
        <JsonLd
          data={{
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumb.map(({ name, url = '' }, index) => ({ '@type': 'ListItem', position: index + 1, name, item: absoluteUrl(url) })),
          }}
        />
      )}
      {track && (
        <JsonLd
          data={getArticleJsonLd({
            type: 'Article',
            lang,
            title: page.data.title,
            description: page.data.description,
            path: page.url,
            image: href(getPageImageUrl(page.slugs)),
            dateModified: page.data.lastModified,
          })}
        />
      )}
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      {track?.stack && track.href === page.url && (
        <dl className="flex flex-wrap items-center gap-2 text-sm">
          <dt className="text-fd-muted-foreground">{t.lesson.testedWith}</dt>
          {track.stack.map((version) => <dd key={version} className="border px-2 py-0.5">{version}</dd>)}
        </dl>
      )}
      <div className="flex flex-row flex-wrap items-center gap-2 border-b pt-2 pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={getPageGithubUrl(page.data.info.fullPath)} />
        {lang !== sourceLanguage && (
          <Link
            href={getTranslationIssueUrl(page.data.title, absoluteUrl(page.url), languages[lang].name)}
            className="ms-auto text-sm text-fd-muted-foreground underline underline-offset-4 hover:text-fd-foreground"
          >
            {t.lesson.reportTranslation}
          </Link>
        )}
      </div>
      <TracingBeam>
        <DocsBody>
          <MDX components={getMDXComponents(site, (Anchor) => createRelativeLink(source, page, Anchor))} />
          <Quiz lesson={lesson} />
        </DocsBody>
      </TracingBeam>
    </DocsPage>
  );
}

export const generateStaticParams = () => pageParams(({ source }) => source.getPages().map(({ slugs }) => ({ slug: slugs })));

export async function generateMetadata(props: PageProps<'/[lang]/docs/[[...slug]]'>): Promise<Metadata> {
  const { site, page } = await getPage(props);
  return createMetadata(site, {
    title: page.data.seoTitle ?? getDocsTitle(page.data.title, getDocsTrail(site, page.url)),
    description: page.data.description ?? site.t.site.description,
    path: splitPath(page.url).path,
    image: getPageImageUrl(page.slugs),
  });
}
