'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/spotlight-new
import { cn } from '@/lib/cn';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import * as m from 'motion/react-m';

/** Motion that starts on its own has to end within five seconds (WCAG 2.2.2), so the light sways once. */
const SWAY = { duration: 5, ease: 'easeInOut' } as const;
const SWAY_PX = 100;
const FADE_IN = { duration: 1.5 };

/** The light is the text color, so it is white on the dark theme and grey on the light one. */
const light = (percent: number) => `color-mix(in srgb, var(--color-fd-foreground) ${percent}%, transparent)`;

const BEAMS = [
  {
    className: 'h-[1380px] w-[560px]',
    transform: 'translateY(-350px) rotate(-45deg)',
    background: `radial-gradient(68.54% 68.72% at 55.02% 31.46%, ${light(8)} 0, ${light(2)} 50%, transparent 80%)`,
  },
  {
    className: 'h-[1380px] w-60 origin-top-left',
    transform: 'rotate(-45deg) translate(5%, -50%)',
    background: `radial-gradient(50% 50% at 50% 50%, ${light(6)} 0, ${light(2)} 80%, transparent 100%)`,
  },
  {
    className: 'h-[1380px] w-60 origin-top-left',
    transform: 'rotate(-45deg) translate(-180%, -70%)',
    background: `radial-gradient(50% 50% at 50% 50%, ${light(4)} 0, ${light(2)} 80%, transparent 100%)`,
  },
];

/** Light that falls from the top left corner. */
function Corner({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0', className)}>
      <m.div animate={{ x: [0, SWAY_PX, 0] }} transition={SWAY} className="absolute inset-0">
        {BEAMS.map(({ className: size, ...style }) => (
          <div key={style.transform} style={style} className={cn('absolute top-0 left-0', size)} />
        ))}
      </m.div>
    </div>
  );
}

/** Two soft lights that cross behind the text. Fills its positioned parent. Decoration only. */
export function Spotlight({ className }: { className?: string }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={FADE_IN}
          aria-hidden
          className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
        >
          <Corner />
          <Corner className="-scale-x-100" />
        </m.div>
      </MotionConfig>
    </LazyMotion>
  );
}
