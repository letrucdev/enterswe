import { isLang, languages, type Lang } from '@/lib/languages';
import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'language';
/** The site was Vietnamese only, at the URLs that are now English. Many of its readers have a browser in English. */
const VIETNAM_TIME_ZONES = ['Asia/Ho_Chi_Minh', 'Asia/Saigon'];
const listeners = new Set<() => void>();

function readChoice() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? undefined;
  } catch {
    return;
  }
}

/** Remembers a choice of the reader, so the site stops offering other languages. */
export function saveLanguage(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Storage is blocked: the site offers the language again on the next page.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The language that the reader chose, or else Vietnamese in Vietnam and the first open one of the browser elsewhere. Undefined on the server. */
export function usePreferredLanguage(openLanguages: Lang[]) {
  return useSyncExternalStore(
    subscribe,
    () => {
      const choice = readChoice();
      if (choice && isLang(choice) && openLanguages.includes(choice)) return choice;
      if (VIETNAM_TIME_ZONES.includes(Intl.DateTimeFormat().resolvedOptions().timeZone)) return 'vi';
      for (const wanted of navigator.languages) {
        const exact = openLanguages.find((lang) => languages[lang].tag.toLowerCase() === wanted.toLowerCase());
        const found = exact ?? openLanguages.find((lang) => languages[lang].tag.split('-')[0] === wanted.split('-')[0]);
        if (found) return found;
      }
    },
    () => undefined,
  );
}
