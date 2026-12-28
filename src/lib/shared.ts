import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Enter SWE';
export const appDescription =
  'Bước vào thế giới software engineering: từ nền tảng, backend, frontend tới vận hành và AI.';
/** Ask AI is locked for now. Set to true to bring back the button and the API. */
export const askAiEnabled: boolean = false;
export const docsRoute = '/docs';
export const blogRoute = '/blog';
export const newsRoute = '/news';
export const docsImageRoute = '/og/docs';
export const blogFeedRoute = `${blogRoute}/rss.xml`;
export const blogAuthor = { name: 'letrucdev', url: 'https://github.com/letrucdev' };
const blogImageRoute = '/og/blog';
const docsMarkdownRoute = '/llms.mdx';
export const repositoryUrl = 'https://github.com/letrucdev/enterswe';
const docsSourceUrl = `${repositoryUrl}/blob/main/content/docs`;

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}

export function getPostImageUrl(slug: string) {
  return `${blogImageRoute}/${slug}`;
}

export function getPageMarkdownUrl(page: { url: string }) {
  return `${docsMarkdownRoute}${page.url}.md`;
}

export function getPageGithubUrl(page: { path: string }) {
  return `${docsSourceUrl}/${encodeURI(page.path)}`;
}
