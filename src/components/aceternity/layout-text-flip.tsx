'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/layout-text-flip
// The gradient of the word comes from the heading of https://ui.aceternity.com/components/spotlight-new
import { AnimatePresence, domMax, LazyMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useState } from 'react';

/** Motion that starts on its own has to end within five seconds (WCAG 2.2.2), so five words get one second each. */
const WORD_MS = 950;
const FLIP = { duration: 0.4 };

/**
 * A box that takes the width of its word. The word flips through the list once and comes back to the first one, and
 * again when the pointer enters. Decoration only: the text around it has to be complete for screen readers.
 */
export function LayoutTextFlip({ words }: { words: string[] }) {
  const [step, setStep] = useState(0);
  const word = words[step % words.length];

  useEffect(() => {
    if (step >= words.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setStep(step + 1), WORD_MS);
    return () => clearTimeout(timer);
  }, [step, words.length]);

  return (
    <LazyMotion features={domMax} strict>
      <m.span
        layout
        transition={FLIP}
        onPointerEnter={() => step >= words.length && setStep(0)}
        className="relative inline-block overflow-hidden align-top bg-fd-foreground px-[0.35em] py-[0.08em] text-fd-background"
        aria-hidden
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={word}
            initial={{ y: '-80%', opacity: 0, filter: 'blur(8px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: '80%', opacity: 0, filter: 'blur(8px)' }}
            transition={FLIP}
            className="inline-block bg-linear-to-b from-neutral-50 to-neutral-400 bg-clip-text whitespace-nowrap text-transparent dark:from-neutral-950 dark:to-neutral-500"
          >
            {word}
          </m.span>
        </AnimatePresence>
      </m.span>
    </LazyMotion>
  );
}
