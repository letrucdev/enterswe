'use client';
import { useSite } from '@/components/site-context';
import { saveLanguage, usePreferredLanguage } from '@/lib/language-choice';
import { languages } from '@/lib/languages';
import { X } from 'lucide-react';
import { useTranslationOf } from './language-menu';

/** Offers the page in the language of the reader. It never redirects: Google asks for that, and links must open what they name. */
export function LanguageOffer() {
  const { lang: current, openLanguages } = useSite();
  const preferred = usePreferredLanguage(openLanguages);
  const getTranslation = useTranslationOf();
  if (!preferred || preferred === current) return null;
  const { url, exists } = getTranslation(preferred);
  if (!exists) return null;
  const { tag, offer } = languages[preferred];
  return (
    <aside lang={tag} className="fixed inset-x-4 bottom-4 z-50 flex items-center gap-4 border bg-fd-popover ps-4 text-sm text-fd-popover-foreground sm:start-auto sm:max-w-md">
      <p className="py-3">
        {offer.text}{' '}
        <a href={url} hrefLang={tag} onClick={() => saveLanguage(preferred)} className="font-medium underline underline-offset-4">{offer.open}</a>
      </p>
      <button type="button" aria-label={offer.close} onClick={() => saveLanguage(current)} className="ms-auto grid size-11 shrink-0 place-items-center text-fd-muted-foreground hover:text-fd-foreground">
        <X className="size-4" />
      </button>
    </aside>
  );
}
