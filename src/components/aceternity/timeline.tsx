'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/timeline
import { cn } from '@/lib/cn';
import { useReadingProgress } from '@/lib/use-reading-progress';
import { domAnimation, LazyMotion, useMotionValueEvent } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, useState, type ReactNode } from 'react';

export interface TimelineEntry {
  title: string;
  content: ReactNode;
}

/** The beam ends here in the window, and a marker fills when it passes the same line. */
const READING_LINE = 0.6;

function Marker() {
  const ref = useRef<HTMLSpanElement>(null);
  const [passed, setPassed] = useState(false);
  useMotionValueEvent(useReadingProgress(ref, READING_LINE), 'change', (value) => setPassed(value > 0));
  return (
    <span
      ref={ref}
      className={cn(
        'absolute start-0 top-7 size-[0.6875rem] border border-fd-foreground transition-colors duration-300 motion-reduce:transition-none',
        passed ? 'bg-fd-foreground' : 'bg-fd-background',
      )}
      aria-hidden
    />
  );
}

/** Steps in order, joined by a line that fills while the visitor scrolls. */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const progress = useReadingProgress(ref, READING_LINE);

  return (
    <LazyMotion features={domAnimation} strict>
      <ol ref={ref} className="relative">
        <span className="absolute inset-y-0 start-[0.3125rem] w-px bg-fd-border" aria-hidden />
        <m.span
          style={{ scaleY: progress }}
          className="absolute inset-y-0 start-[0.3125rem] w-px origin-top bg-fd-foreground motion-reduce:transform-none!"
          aria-hidden
        />
        {entries.map((entry) => (
          <li key={entry.title} className="relative grid gap-x-10 gap-y-1.5 py-5 ps-9 md:grid-cols-[14rem_1fr] md:items-baseline">
            <Marker />
            <h3 className="text-lg font-semibold">{entry.title}</h3>
            {entry.content}
          </li>
        ))}
      </ol>
    </LazyMotion>
  );
}
