import type { Messages } from '@/messages';
import { z } from 'zod';

const PAGE_SIZE = 10;
const MAX_QUERY_LENGTH = 100;
const READER_TIME_ZONE = 'Asia/Ho_Chi_Minh';

const dayParam = z.iso.date().optional().catch(undefined);

const filterSchema = z
  .object({
    q: z.string().catch('').transform((text) => text.trim().slice(0, MAX_QUERY_LENGTH)),
    from: dayParam,
    to: dayParam,
    page: z.coerce.number().int().positive().catch(1),
  })
  .transform(({ from, to, ...rest }) => (from && to && from > to ? { ...rest, from: to, to: from } : { ...rest, from, to }));

export type SearchParams = Record<string, string | string[] | undefined>;
export type ListFilter = z.output<typeof filterSchema>;

/** A parameter that makes no sense is ignored, so an edited or old link still opens the list. */
export const parseFilter = (params: SearchParams): ListFilter => filterSchema.parse(params);

export const isFiltered = ({ q, from, to }: ListFilter) => Boolean(q || from || to);

/** The link to a list. Empty values and the first page are left out. */
export function listUrl(path: string, params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && !(key === 'page' && value === 1)) query.set(key, String(value));
  }
  return query.size > 0 ? `${path}?${query}` : path;
}

/** Readers often type Vietnamese without marks. NFD does not take "đ" apart. */
const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');

const toWords = (text: string) => fold(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Every word has to start a word of the text, in any order. A match inside words would find "ai" in "lại". */
export function matchesText(texts: string[], query: string) {
  const words = toWords(texts.join(' '));
  return toWords(query).every((wanted) => words.some((word) => word.startsWith(wanted)));
}

export function isInRange(date: Date, { from, to }: Pick<ListFilter, 'from' | 'to'>) {
  const day = toDay(date);
  return (!from || day >= from) && (!to || day <= to);
}

const toDay = (date: Date) => date.toISOString().slice(0, 'YYYY-MM-DD'.length);

/** The last days up to today and the current year, as the reader's calendar has them. */
export function getQuickRanges(texts: Messages['filter'], now = new Date()) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: READER_TIME_ZONE }).format(now);
  const lastDays = (count: number) => {
    const first = new Date(today);
    first.setUTCDate(first.getUTCDate() - (count - 1));
    return toDay(first);
  };
  return [
    { name: texts.lastDays(7), from: lastDays(7) },
    { name: texts.lastDays(30), from: lastDays(30) },
    { name: texts.thisYear, from: `${today.slice(0, 'YYYY'.length)}-01-01` },
  ];
}

export function paginate<T>(all: T[], requested: number) {
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const page = Math.min(requested, pages);
  return { items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), page, pages, total: all.length };
}

/** The first, the last and the pages around the current one. `undefined` stands for a gap. */
export function getPageNumbers(page: number, pages: number) {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((number) => number >= 1 && number <= pages);
  return shown.sort((a, b) => a - b).flatMap((number, index) => (index > 0 && number - shown[index - 1] > 1 ? [undefined, number] : [number]));
}
