import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { getPageNumbers, getQuickRanges, listUrl, type ListFilter } from '@/lib/list-filter';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import Form from 'next/form';
import Link from 'next/link';
import type { ReactNode } from 'react';

export const CHIP = 'inline-flex min-h-8 items-center gap-2 border px-2.5 text-sm transition-colors hover:bg-fd-accent';
const SELECTED = 'border-fd-primary bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary';
const FIELD = 'mt-1.5 h-11 w-full border bg-fd-background px-3 text-base text-fd-foreground md:text-sm';

interface Chip {
  name: string;
  href: string;
  active: boolean;
  count?: number;
}

export function ChipNav({ label, chips }: { label: string; chips: Chip[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {chips.map(({ name, href, active, count }) => (
          <li key={name}>
            <Link href={href} aria-current={active ? 'true' : undefined} className={cn(CHIP, active && SELECTED)}>
              {name}
              {count && <span className={cn('text-xs', !active && 'text-fd-muted-foreground')}>{count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface ListFilterBarProps {
  path: string;
  filter: ListFilter;
  placeholder: string;
  /** Other parameters of the page that a search must keep. */
  keep?: Record<string, string | undefined>;
}

export async function ListFilterBar({ path, filter: { q, from, to }, placeholder, keep = {} }: ListFilterBarProps) {
  const { t } = await getCurrentSite();
  const ranges = getQuickRanges(t.filter).map((range) => {
    const active = range.from === from && !to;
    return { name: range.name, active, href: listUrl(path, { ...keep, q, from: active ? undefined : range.from }) };
  });
  return (
    <search className="block space-y-4">
      {/* The inputs keep what was typed, so a link that changes the filter needs a new form. */}
      <Form key={listUrl(path, { ...keep, q, from, to })} action={path} className="grid grid-cols-2 items-end gap-3 text-sm text-fd-muted-foreground md:grid-cols-[minmax(0,1fr)_10rem_10rem_auto]">
        {Object.entries(keep).map(([name, value]) => value && <input key={name} type="hidden" name={name} value={value} />)}
        <label className="col-span-2 md:col-span-1">
          {t.client.search}
          <input type="search" name="q" defaultValue={q} placeholder={placeholder} className={FIELD} />
        </label>
        <label>
          {t.filter.from}
          <input type="date" name="from" defaultValue={from} className={FIELD} />
        </label>
        <label>
          {t.filter.to}
          <input type="date" name="to" defaultValue={to} className={FIELD} />
        </label>
        <button type="submit" className="col-span-2 flex h-11 items-center justify-center gap-2 bg-fd-primary px-5 font-medium text-fd-primary-foreground transition-opacity hover:opacity-85 md:col-span-1">
          <Search className="size-4" aria-hidden />
          {t.filter.submit}
        </button>
      </Form>
      <ChipNav label={t.filter.period} chips={ranges} />
    </search>
  );
}

export async function ResultCount({ children, clearHref }: { children: ReactNode; clearHref: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-sm">
      <p role="status" className="text-fd-muted-foreground">{children}</p>
      <Link href={clearHref} className="underline underline-offset-4">{(await getCurrentSite()).t.filter.clear}</Link>
    </div>
  );
}

const PAGE_LINK = 'flex h-11 min-w-11 items-center justify-center gap-1.5 border px-3 text-sm';

export async function Pagination({ page, pages, getHref }: { page: number; pages: number; getHref: (page: number) => string }) {
  const { filter } = (await getCurrentSite()).t;
  if (pages === 1) return null;
  return (
    <nav aria-label={filter.pages}>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {page > 1 && (
          <li>
            <Link href={getHref(page - 1)} rel="prev" className={cn(PAGE_LINK, 'transition-colors hover:bg-fd-accent')}>
              <ChevronLeft className="size-4" aria-hidden /><span className="max-sm:sr-only">{filter.previous}</span>
            </Link>
          </li>
        )}
        {getPageNumbers(page, pages).map((number, index) =>
          number === undefined ? (
            <li key={`gap-${index}`} aria-hidden className="px-1 text-fd-muted-foreground">…</li>
          ) : (
            <li key={number}>
              <Link
                href={getHref(number)}
                aria-label={filter.page(number)}
                aria-current={number === page ? 'page' : undefined}
                className={cn(PAGE_LINK, number === page ? SELECTED : 'transition-colors hover:bg-fd-accent')}
              >
                {number}
              </Link>
            </li>
          ),
        )}
        {page < pages && (
          <li>
            <Link href={getHref(page + 1)} rel="next" className={cn(PAGE_LINK, 'transition-colors hover:bg-fd-accent')}>
              <span className="max-sm:sr-only">{filter.next}</span><ChevronRight className="size-4" aria-hidden />
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
