'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/card-spotlight
// The dots are a CSS background here: the original draws them with three.js, which is far heavier than the effect.
import { cn } from '@/lib/cn';
import type { MouseEvent, ReactNode } from 'react';

function followPointer({ currentTarget, clientX, clientY }: MouseEvent<HTMLElement>) {
  const { left, top } = currentTarget.getBoundingClientRect();
  currentTarget.style.setProperty('--spot-x', `${clientX - left}px`);
  currentTarget.style.setProperty('--spot-y', `${clientY - top}px`);
}

/** Lights up a field of dots around the pointer. */
export function CardSpotlight({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('group/spotlight relative overflow-hidden', className)} onMouseMove={followPointer}>
      <div
        className="spotlight-dots pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100 group-has-focus-visible/spotlight:opacity-100"
        aria-hidden
      />
      {children}
    </div>
  );
}
