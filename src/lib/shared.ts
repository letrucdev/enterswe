import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Backend Academy';
export const appDescription =
  'Lộ trình backend theo từng mảng, từ Linux, mạng và database tới framework, container và triển khai.';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
const docsMarkdownRoute = '/llms.mdx';
const docsSourceUrl = 'https://github.com/letrucdev/spring-training/blob/main/content/docs';

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}

export function getPageMarkdownUrl(page: { url: string }) {
  return `${docsMarkdownRoute}${page.url}.md`;
}

export function getPageGithubUrl(page: { path: string }) {
  return `${docsSourceUrl}/${encodeURI(page.path)}`;
}
