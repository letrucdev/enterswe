import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Spring Training';
export const appDescription =
  'Lộ trình Java Spring Boot từ Fresher đến Senior, học theo Spec Driven Development.';
/** For URLs that do not go through the Link of Next.js, which adds it by itself. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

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
