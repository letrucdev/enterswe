'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/background-ripple-effect
import { cn } from '@/lib/cn';
import { useState, type CSSProperties } from 'react';

const ROWS = 11;
const COLS = 37;
const CELL_PX = 56;
const DELAY_PER_CELL_MS = 55;
const DURATION_PER_CELL_MS = 80;
const CELLS = Array.from({ length: ROWS * COLS }, (_, i) => ({ row: Math.floor(i / COLS), col: i % COLS }));

/** Where the ripple that greets the visitor starts. */
const TOP_CENTER = { row: 0, col: Math.floor(COLS / 2) };

/** Square cells behind the hero. A click sends a ripple out from its cell. Decoration only. */
export function BackgroundRippleEffect({ className }: { className?: string }) {
  const [ripple, setRipple] = useState({ ...TOP_CENTER, key: 0 });

  return (
    <div className={cn('absolute inset-0 flex justify-center overflow-hidden', className)} aria-hidden>
      <div
        key={ripple.key}
        className="grid shrink-0 self-start mask-radial-from-10% mask-radial-to-75% mask-radial-at-top mask-b-from-30%"
        style={{ gridTemplateColumns: `repeat(${COLS}, ${CELL_PX}px)`, gridAutoRows: CELL_PX }}
      >
        {CELLS.map(({ row, col }) => {
          const distance = Math.hypot(ripple.row - row, ripple.col - col);
          return (
            <div
              key={`${row}-${col}`}
              className="border-[0.5px] border-fd-foreground/25 bg-fd-foreground/15 opacity-40 transition-opacity duration-150 hover:opacity-100 motion-safe:animate-cell-ripple"
              style={{
                '--ripple-delay': `${distance * DELAY_PER_CELL_MS}ms`,
                '--ripple-duration': `${200 + distance * DURATION_PER_CELL_MS}ms`,
              } as CSSProperties}
              onClick={() => setRipple({ row, col, key: ripple.key + 1 })}
            />
          );
        })}
      </div>
    </div>
  );
}
