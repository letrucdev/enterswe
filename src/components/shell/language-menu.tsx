'use client';
import { useSite } from '@/components/site-context';
import { cn } from '@/lib/cn';
import { languages, localizePath, splitPath, type Lang } from '@/lib/languages';
import { saveLanguage } from '@/lib/language-choice';
import { Popover } from '@base-ui/react/popover';
import { usePathname } from 'fumadocs-core/framework';
import { Check, Languages } from 'lucide-react';

/** The page in another language, or the nearest page above it that this language has. */
export function useTranslationOf() {
  const { missing } = useSite();
  const { path } = splitPath(usePathname());
  return (lang: Lang) => {
    const without = missing[lang] ?? [];
    if (!without.includes(path)) return { url: localizePath(lang, path), exists: true };
    const [, section, track] = path.split('/');
    const overview = [`/${section}/${track}`, `/${section}`].find((candidate) => !without.includes(candidate)) ?? '/';
    return { url: localizePath(lang, overview), exists: false };
  };
}

export function LanguageMenu({ fullName }: { fullName?: boolean }) {
  const { lang: current, openLanguages, t } = useSite();
  const getTranslation = useTranslationOf();
  if (openLanguages.length < 2) return null;
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`${t.changeLanguage}: ${languages[current].name}`}
        className="flex h-9 items-center gap-1.5 px-2 text-xs font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
      >
        <Languages className="size-4" aria-hidden />
        {fullName ? languages[current].name : current.toUpperCase()}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={4} collisionPadding={8} className="z-50">
          <Popover.Popup className="w-64 border bg-fd-popover text-fd-popover-foreground">
            <nav aria-label={t.changeLanguage}>
              <ul className="divide-y">
                {openLanguages.map((lang) => {
                  const { name, tag } = languages[lang];
                  const { url, exists } = getTranslation(lang);
                  return (
                    <li key={lang}>
                      {/* A full page load: the whole document changes language. */}
                      <a
                        href={url}
                        hrefLang={tag}
                        aria-current={lang === current ? 'true' : undefined}
                        onClick={() => saveLanguage(lang)}
                        className={cn('flex min-h-11 items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-fd-accent', lang === current && 'font-medium')}
                      >
                        <span className="flex-1">
                          <span lang={tag}>{name}</span>
                          {!exists && <span className="block text-xs text-fd-muted-foreground">{t.notInLanguage}</span>}
                        </span>
                        {lang === current && <Check className="size-4" aria-hidden />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
