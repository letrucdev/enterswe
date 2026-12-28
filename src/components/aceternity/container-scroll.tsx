'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/container-scroll-animation
import { domAnimation, LazyMotion, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

const UPRIGHT_AT_PX = 360;

/** Leans its content back at the top of the page and raises it while the visitor scrolls. */
export function ContainerScroll({ children }: { children: ReactNode }) {
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, UPRIGHT_AT_PX], [14, 0]);
  const scale = useTransform(scrollY, [0, UPRIGHT_AT_PX], [0.96, 1]);

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="perspective-[2400px] md:perspective-[1000px]">
        <m.div style={{ rotateX, scale }} className="origin-top border bg-fd-card p-2 motion-reduce:transform-none! md:p-3">
          <div className="bg-fd-background">{children}</div>
        </m.div>
      </div>
    </LazyMotion>
  );
}
