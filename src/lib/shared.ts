import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Spring Training';
export const appDescription =
  'Lộ trình Java Spring Boot từ Fresher đến Senior, học theo Spec Driven Development.';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
const docsMarkdownRoute = '/llms.mdx';
const docsSourceUrl = 'https://github.com/letrucdev/spring-training/blob/main/content/docs';

export const navLinks = [
  { text: 'Bắt đầu', href: '/docs', match: 'root' },
  { text: 'SDD', href: '/docs/sdd', match: '/docs/sdd' },
  { text: 'Fresher', href: '/docs/fresher', match: '/docs/fresher' },
  { text: 'Junior', href: '/docs/junior', match: '/docs/junior' },
  { text: 'Middle', href: '/docs/middle', match: '/docs/middle' },
  { text: 'Senior', href: '/docs/senior', match: '/docs/senior' },
] as const;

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
