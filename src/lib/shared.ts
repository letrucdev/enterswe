export const appName = 'Enter SWE';
/** Ask AI is locked for now. Set to true to bring back the button and the API. */
export const askAiEnabled: boolean = false;
/** At least 112px, as Google asks for a logo. */
export const logoRoute = '/apple-icon.png';
// Paths of the default language, `localizePath` gives the ones of the others.
export const docsRoute = '/docs';
export const blogRoute = '/blog';
export const newsRoute = '/news';
/** The image of every page without one of its own. */
export const siteImageRoute = '/og/image.png';
export const docsImageRoute = '/og/docs';
export const blogFeedRoute = `${blogRoute}/rss.xml`;
export const blogAuthor = { name: 'letrucdev', url: 'https://github.com/letrucdev' };
const blogImageRoute = '/og/blog';
const newsImageRoute = '/og/news';
const docsMarkdownRoute = '/llms.mdx';
export const repositoryUrl = 'https://github.com/letrucdev/enterswe';

/** The last segment of the image of a lesson. */
export const pageImageName = 'image.png';

export function getPageImageUrl(slugs: string[]) {
  return [docsImageRoute, ...slugs, pageImageName].join('/');
}

export function getPostImageUrl(slug: string) {
  return `${blogImageRoute}/${slug}`;
}

export function getNewsImageUrl(slug: string) {
  return `${newsImageRoute}/${slug}`;
}

/** Takes the path without a language. */
export function getPageMarkdownUrl(path: string) {
  return `${docsMarkdownRoute}${path}.md`;
}

export function getPageGithubUrl(file: string) {
  return `${repositoryUrl}/blob/main/${encodeURI(file.replaceAll('\\', '/'))}`;
}

/** A new issue with everything filled in but the error itself. */
export function getTranslationIssueUrl(title: string, pageUrl: string, language: string) {
  const body = `Page: ${pageUrl}\nLanguage: ${language}\n\nThe text that is wrong:\n\nWhat it should say:\n`;
  return `${repositoryUrl}/issues/new?${new URLSearchParams({ title: `Translation: ${title}`, body })}`;
}
