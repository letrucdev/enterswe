interface LanguageInfo {
  /** In the language itself, as readers look for it. */
  name: string;
  /** For `lang`, `hreflang` and `Intl`. Google does not accept regions such as `es-419`. */
  tag: string;
  openGraph: string;
  /** The folder of the stock widget: https://www.tradingview.com/widget-docs/ */
  tradingView: string;
  /** Shown on a page of another language, so it is written in this one. */
  offer: { text: string; open: string; close: string };
}

/** The keys are the first part of the URL. */
export const languages = {
  vi: {
    name: 'Tiếng Việt',
    tag: 'vi',
    openGraph: 'vi_VN',
    tradingView: 'vi_VN',
    offer: { text: 'Trang này có bản tiếng Việt.', open: 'Đọc bản tiếng Việt', close: 'Đóng' },
  },
  en: {
    name: 'English',
    tag: 'en',
    openGraph: 'en_US',
    tradingView: 'en',
    offer: { text: 'This page is available in English.', open: 'Read it in English', close: 'Close' },
  },
} satisfies Record<string, LanguageInfo>;

export type Lang = keyof typeof languages;

/** Lessons and blog posts are written in this language, then translated. */
export const sourceLanguage: Lang = 'vi';

/** News comes from English sources, so it is written in English first. */
export const newsSourceLanguage: Lang = 'en';

/** The language without a prefix in its URLs. */
export const defaultLanguage: Lang = 'en';

/** Languages that readers of the production site can open. */
const publishedLanguages: Lang[] = ['vi', 'en'];

/** Server only: the browser does not know VERCEL_ENV. Previews also show the languages still being translated. */
export const openLanguages: Lang[] = process.env.VERCEL_ENV === 'production' ? publishedLanguages : (Object.keys(languages) as Lang[]);

export const isLang = (value: string): value is Lang => Object.hasOwn(languages, value);

/** The public URL of a path such as `/docs/java` in a language. */
export function localizePath(lang: Lang, path: string) {
  if (lang === defaultLanguage) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

/** The opposite of `localizePath`. Also takes `/vi/docs` apart, the internal path of a page of the default language. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const [, first] = pathname.split('/', 2);
  if (!isLang(first)) return { lang: defaultLanguage, path: pathname };
  return { lang: first, path: pathname.slice(first.length + 1) || '/' };
}
