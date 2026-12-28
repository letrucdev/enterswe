import { useMotionValue } from 'motion/react';
import { useEffect, type RefObject } from 'react';

/**
 * How much of the element is above the reading line, from 0 to 1. The line sits at `line` of the window height.
 * Over the last part of the page it slides to the bottom edge, or the end of the page would never be reached.
 */
export function useReadingProgress(ref: RefObject<HTMLElement | null>, line: number) {
  const progress = useMotionValue(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    function update() {
      const { top, height } = element!.getBoundingClientRect();
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      const y = Math.max(window.innerHeight * line, window.innerHeight - Math.max(left, 0));
      progress.set(Math.min(Math.max((y - top) / height, 0), 1));
    }

    // Also runs once at the start, and when a hint or a solution makes the page longer.
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ref, line, progress]);

  return progress;
}
