'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/timeline
import { cn } from '@/lib/cn';
import { domAnimation, LazyMotion, useInView, useScroll } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, type ReactNode } from 'react';

export interface TimelineEntry {
  title: string;
  icon: ReactNode;
  content: ReactNode;
}

/** The beam ends here in the window, and a marker fills when it passes the same line. */
const READING_LINE = '60%';
const PASSED_READING_LINE = { margin: '100000px 0px -40% 0px' } as const;

function Marker() {
  const ref = useRef<HTMLSpanElement>(null);
  const passed = useInView(ref, PASSED_READING_LINE);
  return (
    <span
      ref={ref}
      className={cn(
        'absolute start-0 top-9 size-[0.6875rem] border border-fd-foreground transition-colors duration-300 motion-reduce:transition-none',
        passed ? 'bg-fd-foreground' : 'bg-fd-background',
      )}
      aria-hidden
    />
  );
}

/** Steps in order, joined by a line that fills while the visitor scrolls. */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${READING_LINE}`, `end ${READING_LINE}`] });

  return (
    <LazyMotion features={domAnimation} strict>
      <ol ref={ref} className="relative">
        <span className="absolute inset-y-0 start-[0.3125rem] w-px bg-fd-border" aria-hidden />
        <m.span
          style={{ scaleY: scrollYProgress }}
          className="absolute inset-y-0 start-[0.3125rem] w-px origin-top bg-fd-foreground motion-reduce:transform-none!"
          aria-hidden
        />
        {entries.map((entry) => (
          <li key={entry.title} className="relative grid gap-4 py-7 ps-9 md:grid-cols-[14rem_1fr] md:gap-10 md:py-10">
            <Marker />
            <h3 className="flex items-center gap-3 self-start text-2xl font-semibold md:sticky md:top-20 md:text-3xl [&_svg]:size-6">
              {entry.icon}
              {entry.title}
            </h3>
            {entry.content}
          </li>
        ))}
      </ol>
    </LazyMotion>
  );
}
