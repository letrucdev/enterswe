'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/background-ripple-effect
import { cn } from '@/lib/cn';
import { useState, type CSSProperties } from 'react';

/** The hero shows 8 rows, more when its text wraps on very narrow phones. */
const ROWS = 11;
const COLS = 18;
const DELAY_PER_CELL_MS = 55;
const DURATION_PER_CELL_MS = 80;
const CELLS = Array.from({ length: ROWS * COLS }, (_, i) => ({ row: Math.floor(i / COLS), col: i % COLS }));

/** Where the ripple that greets the visitor starts. */
const TOP_CENTER = { row: 0, col: (COLS - 1) / 2 };

/**
 * Square cells that divide the width of their parent evenly: 6 across on phones, 12 on tablets, 18 on desktops.
 * A click sends a ripple out from its cell. Decoration only.
 */
export function BackgroundRippleEffect({ className }: { className?: string }) {
  const [ripple, setRipple] = useState({ ...TOP_CENTER, key: 0 });

  return (
    <div className={cn('absolute inset-0 flex justify-center overflow-hidden', className)} aria-hidden>
      <div
        key={ripple.key}
        className="grid w-[300%] shrink-0 self-start md:w-[150%] lg:w-full"
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
      >
        {CELLS.map(({ row, col }) => {
          const distance = Math.hypot(ripple.row - row, ripple.col - col);
          return (
            <div
              key={`${row}-${col}`}
              className="aspect-square border-[0.5px] border-fd-foreground/25 bg-fd-foreground/15 opacity-40 transition-opacity duration-150 hover:opacity-100 motion-safe:animate-cell-ripple"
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
