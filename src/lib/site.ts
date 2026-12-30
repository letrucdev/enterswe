// The content holds the answers of the quizzes. Not in `source.ts`: Fumadocs also runs that file outside Next.js.
import 'server-only';
import { defaultLanguage, languages, localizePath, openLanguages, sourceLanguage, splitPath, type Lang } from '@/lib/languages';
import { blogRoute, docsRoute, newsRoute } from '@/lib/shared';
import { contents, type Content } from '@/lib/source';
import { buildTrackGroups, trackIds, type TrackGroup, type TrackId } from '@/lib/tracks';
import { messages, type Messages } from '@/messages';

/** Everything that depends on the language of a page. */
export interface Site extends Content {
  lang: Lang;
  t: Messages;
  openTracks: TrackId[];
  groups: TrackGroup[];
  /** Paths of the pages, without the language. */
  paths: Set<string>;
  /** The URL of a page of the site shell, which every language has. */
  href: (path: string) => string;
}

function createSite(lang: Lang, content: Content): Site {
  const { source, blogPosts, newsDays } = content;
  const t = messages[lang];
  const openTracks = trackIds.filter((id) => source.getPage([id]));
  const pages = [...source.getPages(), ...blogPosts, ...blogPosts.flatMap(({ tags }) => tags), ...newsDays];
  return {
    ...content,
    lang,
    t,
    openTracks,
    groups: buildTrackGroups(lang, t.tracks, openTracks),
    paths: new Set(['/', blogRoute, newsRoute, ...pages.map(({ url }) => splitPath(url).path)]),
    href: (path) => localizePath(lang, path),
  };
}

const sites = new Map([...contents].map(([lang, content]) => [lang, createSite(lang, content)]));

/** Undefined for a language that is not open. */
export const findSite = (lang: string) => sites.get(lang as Lang);

const getPath = (href: string) => href.split(/[?#]/, 1)[0];
const isPagePath = (path: string) => [docsRoute, blogRoute, newsRoute].some((route) => path === route || path.startsWith(`${route}/`));

/**
 * A link that a page writes without a language, such as `/docs/java`. It stays in the language of the page, or opens the
 * source while there is no translation.
 */
export function resolveContentLink(site: Site, href: string) {
  const path = getPath(href);
  if (!isPagePath(path)) return href;
  return localizePath(site.paths.has(decodeURI(path)) ? site.lang : sourceLanguage, href);
}

/** The URLs of a page in the languages that have it, for `hreflang`. Undefined when there is only one. */
export function getAlternates(path: string): Record<string, string> | undefined {
  const available = openLanguages.filter((lang) => sites.get(lang)?.paths.has(path));
  if (available.length < 2) return;
  const fallback = available.includes(defaultLanguage) ? defaultLanguage : available[0];
  return {
    ...Object.fromEntries(available.map((lang) => [languages[lang].tag, localizePath(lang, path)])),
    'x-default': localizePath(fallback, path),
  };
}

/** For every other open language: the pages of this one that it does not have, for the language menu. */
export function getMissingPaths(site: Site): Partial<Record<Lang, string[]>> {
  return Object.fromEntries(
    [...sites.values()].filter(({ lang }) => lang !== site.lang).map(({ lang, paths }) => [lang, [...site.paths].filter((path) => !paths.has(path))]),
  );
}
