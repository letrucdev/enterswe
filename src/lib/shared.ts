import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Enter SWE';
export const appDescription =
  'Bước vào thế giới software engineering: từ nền tảng, backend, frontend tới vận hành và AI.';
/** The home page in search results, with the words that learners search for. */
export const homeSeoTitle = `Học lập trình Backend, Frontend từ cơ bản | ${appName}`;
export const homeSeoDescription =
  'Lộ trình học software engineering bằng tiếng Việt: backend, frontend, vận hành và AI. Khóa Spring Boot từ Fresher tới Senior có diagram, bài thực hành và dự án.';
/** Ask AI is locked for now. Set to true to bring back the button and the API. */
export const askAiEnabled: boolean = false;
/** At least 112px, as Google asks for a logo. */
export const logoRoute = '/apple-icon.png';
export const docsRoute = '/docs';
export const blogRoute = '/blog';
export const newsRoute = '/news';
/** The image of every page without one of its own. */
export const siteImageRoute = '/og/image.png';
export const docsImageRoute = '/og/docs';
export const blogFeedRoute = `${blogRoute}/rss.xml`;
export const blogAuthor = { name: 'letrucdev', url: 'https://github.com/letrucdev' };
export const newsCredit = `AI tổng hợp, ${blogAuthor.name} duyệt`;
const blogImageRoute = '/og/blog';
const newsImageRoute = '/og/news';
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

export function getNewsImageUrl(slug: string) {
  return `${newsImageRoute}/${slug}`;
}

export function getPageMarkdownUrl(page: { url: string }) {
  return `${docsMarkdownRoute}${page.url}.md`;
}

export function getPageGithubUrl(page: { path: string }) {
  return `${docsSourceUrl}/${encodeURI(page.path)}`;
}
