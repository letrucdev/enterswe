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
  example: ReactNode;
}

/** The beam ends here in the window, and a marker fills when it passes the same line. */
const READING_LINE = 0.6;
/** From the top of a step to its marker, the same distance as `top-7` below. */
const MARKER_TOP_PX = 28;

/**
 * Steps in order, joined by a line that fills while the visitor scrolls. On wide screens the examples share the
 * right half and only the one of the current step shows.
 */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const progress = useReadingProgress(ref, READING_LINE);
  const [{ passed, active }, setPosition] = useState({ passed: 0, active: 0 });

  useMotionValueEvent(progress, 'change', (value) => {
    const list = ref.current;
    if (!list) return;
    const end = value * list.offsetHeight;
    const count = Array.from(list.querySelectorAll('li')).filter((item) => item.dataset.step && item.offsetTop + MARKER_TOP_PX <= end).length;
    // A step picked by hand stays until the beam reaches or leaves a marker.
    setPosition((last) => (last.passed === count ? last : { passed: count, active: Math.max(count - 1, 0) }));
  });

  return (
    <LazyMotion features={domAnimation} strict>
      <ol ref={ref} className="relative lg:grid lg:min-h-160 lg:auto-rows-fr">
        <span className="absolute inset-y-0 start-[1.3125rem] lg:start-[1.8125rem] z-10 w-px bg-fd-border" aria-hidden />
        <m.span
          style={{ scaleY: progress }}
          className="absolute inset-y-0 start-[1.3125rem] lg:start-[1.8125rem] z-10 w-px origin-top bg-fd-foreground motion-reduce:transform-none!"
          aria-hidden
        />
        {entries.map(({ title, text, example }, i) => (
          <li key={title} data-step={i + 1} className="border-b last:border-b-0 lg:border-b-0">
            <div
              className={cn(
                'relative h-full py-5 ps-11 pe-4 lg:ps-15 lg:pe-6 transition-colors motion-reduce:transition-none lg:w-1/2 lg:border-b',
                i === entries.length - 1 && 'lg:border-b-0',
                i === active && 'lg:bg-fd-accent',
              )}
            >
              <span
                className={cn(
                  'absolute start-4 top-7 z-20 lg:start-6 size-[0.6875rem] border border-fd-foreground transition-colors duration-300 motion-reduce:transition-none',
                  i < passed ? 'bg-fd-foreground' : 'bg-fd-background',
                )}
                aria-hidden
              />
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-pretty text-fd-muted-foreground">{text}</p>
              <button
                type="button"
                aria-label={`Xem ví dụ: ${title}`}
                aria-pressed={i === active}
                onClick={() => setPosition({ passed, active: i })}
                className="absolute inset-0 cursor-pointer max-lg:hidden"
              />
            </div>
            <div
              className={cn(
                'min-w-0 ps-11 pe-4 pb-6 lg:absolute lg:inset-y-0 lg:start-1/2 lg:end-0 lg:flex lg:flex-col lg:justify-center lg:border-s lg:p-10',
                'lg:transition-opacity lg:duration-300 motion-reduce:transition-none',
                i !== active && 'lg:invisible lg:opacity-0',
              )}
            >
              {example}
            </div>
          </li>
        ))}
      </ol>
    </LazyMotion>
  );
}
