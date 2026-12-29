import { openLanguages } from '@/lib/languages';
import { findSite, type Site } from '@/lib/site';
import { notFound } from 'next/navigation';

/** The site of a Route Handler, where `next/root-params` does not work yet. */
export async function getRouteSite(params: Promise<{ lang: string }>) {
  return findSite((await params).lang) ?? notFound();
}

export const languageParams = () => openLanguages.map((lang) => ({ lang }));

/**
 * The static params of a route below `[lang]`, for every language in one list. With one list for each language, an empty
 * one, such as a blog without posts, makes Next.js drop the pages of all languages without a warning.
 */
export function pageParams<T>(getParams: (site: Site) => T[]) {
  return openLanguages.flatMap((lang) => getParams(findSite(lang)!).map((params) => ({ lang, ...params })));
}
