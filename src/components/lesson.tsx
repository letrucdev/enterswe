import { ChevronDown, CircleCheck, Lightbulb, PencilLine, Telescope } from 'lucide-react';
import { getCurrentSite } from '@/lib/current-site';
import { resolveContentLink } from '@/lib/site';
import Link from 'next/link';
import type { ReactNode } from 'react';

function Reveal({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <details className="lesson my-3 border bg-fd-card">
      <summary className="not-prose flex min-h-11 cursor-pointer list-none items-center gap-2.5 px-4 text-sm font-medium [&_svg]:size-4 [&_svg]:shrink-0">
        {icon}
        {title}
        <ChevronDown className="chevron ms-auto text-fd-muted-foreground transition-transform motion-reduce:transition-none" aria-hidden />
      </summary>
      <div className="border-t px-4 py-1">{children}</div>
    </details>
  );
}

export async function Hint({ title, children }: { title?: string; children: ReactNode }) {
  return <Reveal icon={<Lightbulb aria-hidden />} title={title ?? (await getCurrentSite()).t.lesson.hint}>{children}</Reveal>;
}

export async function Solution({ title, children }: { title?: string; children: ReactNode }) {
  return <Reveal icon={<CircleCheck aria-hidden />} title={title ?? (await getCurrentSite()).t.lesson.solution}>{children}</Reveal>;
}

/** Depth that a first reading can skip. */
export async function Advanced({ title, children }: { title: string; children: ReactNode }) {
  return <Reveal icon={<Telescope aria-hidden />} title={(await getCurrentSite()).t.lesson.advanced(title)}>{children}</Reveal>;
}

export function Exercise({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="my-5 border border-dashed px-4 py-3">
      <p className="not-prose flex items-center gap-2.5 font-medium">
        <PencilLine className="size-4 shrink-0" aria-hidden />
        {title}
      </p>
      {children}
    </section>
  );
}

/** Joined cells with a one pixel rule between them, like the feature grid of the reference docs. */
export function LinkGrid({ children }: { children: ReactNode }) {
  return <div className="not-prose my-6 grid gap-px border bg-fd-border sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2">{children}</div>;
}

/** Takes a path without a language, like the links in a lesson. */
export async function LinkCell({ href, title, children }: { href: string; title: string; children: ReactNode }) {
  return (
    <Link href={resolveContentLink(await getCurrentSite(), href)} className="flex flex-col gap-2 bg-fd-background p-5 transition-colors hover:bg-fd-accent">
      <span className="font-medium">{title}</span>
      <span className="text-sm text-fd-muted-foreground">{children}</span>
    </Link>
  );
}
