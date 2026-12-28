'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/layout-text-flip
import { AnimatePresence, domAnimation, LazyMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useState } from 'react';

/** Motion that starts on its own has to end within five seconds (WCAG 2.2.2), so five words get one second each. */
const WORD_MS = 950;
const FLIP = { duration: 0.4 };

/**
 * A box whose word flips through the list once and comes back to the first word. It plays again when the pointer
 * enters. The box is as wide as the longest word and never resizes, so use words of about the same length.
 * Decoration only: the text around it has to be complete for screen readers.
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
    <LazyMotion features={domAnimation} strict>
      <span
        onPointerEnter={() => step >= words.length && setStep(0)}
        className="inline-grid justify-items-center overflow-hidden bg-fd-foreground px-[0.35em] py-[0.08em] whitespace-nowrap text-fd-background *:[grid-area:1/1]"
        aria-hidden
      >
        {words.map((item) => <span key={item} className="invisible">{item}</span>)}
        <AnimatePresence initial={false}>
          <m.span
            key={word}
            initial={{ y: '-80%', opacity: 0, filter: 'blur(8px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: '80%', opacity: 0, filter: 'blur(8px)' }}
            transition={FLIP}
          >
            {word}
          </m.span>
        </AnimatePresence>
      </span>
    </LazyMotion>
  );
}
