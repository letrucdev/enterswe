import { languages, type Lang } from '@/lib/languages';

export const formatDate = (lang: Lang, date: Date) => new Intl.DateTimeFormat(languages[lang].tag, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
