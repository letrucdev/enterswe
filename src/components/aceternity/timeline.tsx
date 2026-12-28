'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/timeline
import { cn } from '@/lib/cn';
import { useReadingProgress } from '@/lib/use-reading-progress';
import { domAnimation, LazyMotion, useMotionValueEvent } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, useState, type ReactNode } from 'react';

export interface TimelineEntry {
  title: string;
  text: string;
  /** Drawn large beside the list while the step is the current one, on wide screens only. */
  icon: ReactNode;
}

/** The beam ends here in the window, and a step lights up when it passes the same line. */
const READING_LINE = 0.6;

/** Steps in order, joined by a line that fills while the visitor scrolls. The heading stays beside them. */
export function Timeline({ heading, entries }: { heading: ReactNode; entries: TimelineEntry[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const progress = useReadingProgress(ref, READING_LINE);
  const [passed, setPassed] = useState(0);
  const active = Math.max(passed - 1, 0);

  useMotionValueEvent(progress, 'change', (value) => {
    const list = ref.current;
    if (!list) return;
    const end = value * list.offsetHeight;
    setPassed(Array.from(list.querySelectorAll<HTMLElement>('[data-marker]')).filter((marker) => marker.parentElement!.offsetTop + marker.offsetTop <= end).length);
  });

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[2fr_3fr]">
        <div className="self-start lg:sticky lg:top-28">
          {heading}
          <div className="relative -ms-5 mt-10 size-72 text-fd-muted-foreground opacity-60 max-lg:hidden" aria-hidden>
            {entries.map(({ title, icon }, i) => (
              <div
                key={title}
                className={cn('absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none [&>svg]:size-full [&>svg]:stroke-[0.15]', i !== active && 'opacity-0')}
              >
                {icon}
              </div>
            ))}
          </div>
        </div>
        <ol ref={ref} className="relative">
          <span className="absolute inset-y-0 start-[0.3125rem] w-px bg-fd-border" aria-hidden />
          <m.span
            style={{ scaleY: progress }}
            className="absolute inset-y-0 start-[0.3125rem] w-px origin-top bg-fd-foreground motion-reduce:transform-none!"
            aria-hidden
          />
          {entries.map(({ title, text }, i) => (
            <li key={title} className="relative py-6 ps-10 md:ps-14 lg:py-9">
              <span
                data-marker
                className={cn(
                  'absolute start-0 top-9 size-[0.6875rem] border border-fd-foreground transition-colors duration-300 motion-reduce:transition-none lg:top-12',
                  i < passed ? 'bg-fd-foreground' : 'bg-fd-background',
                )}
                aria-hidden
              />
              <h3
                className={cn(
                  'text-2xl font-semibold tracking-tight transition-colors duration-500 motion-reduce:transition-none md:text-3xl',
                  i >= passed && 'text-fd-muted-foreground',
                )}
              >
                {title}
              </h3>
              <p className="mt-2 max-w-xl text-pretty text-fd-muted-foreground md:text-lg">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </LazyMotion>
  );
}
