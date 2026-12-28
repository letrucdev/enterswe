'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/tracing-beam
import { domAnimation, LazyMotion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

const TAIL_PX = 320;
const SPRING = { stiffness: 500, damping: 90 };

/** A line beside the text that follows how far the reader is. */
export function TracingBeam({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const gradientId = useId();
  const [height, setHeight] = useState(0);
  const length = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 40%', 'end 60%'] });
  const head = useSpring(useTransform(() => scrollYProgress.get() * length.get()), SPRING);
  const tail = useTransform(head, (y) => y - TAIL_PX);

  // Opening a hint or a solution makes the page longer.
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setHeight(entry.contentRect.height);
      length.set(entry.contentRect.height);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [length]);

  const path = `M 1 0 V 24 l 12 16 V ${height * 0.8} l -12 16 V ${height}`;

  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={ref} className="relative">
        {height > 0 && (
          <svg width="14" height={height} className="pointer-events-none absolute top-0 -start-6 hidden xl:block" fill="none" aria-hidden>
            <path d={path} className="stroke-fd-border" />
            <path d={path} stroke={`url(#${gradientId})`} strokeWidth="1.5" className="motion-reduce:hidden" />
            <defs>
              <m.linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={tail} y2={head} className="text-fd-foreground">
                <stop stopColor="currentColor" stopOpacity="0.5" />
                <stop offset="0.9" stopColor="currentColor" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </m.linearGradient>
            </defs>
          </svg>
        )}
        {children}
      </div>
    </LazyMotion>
  );
}
