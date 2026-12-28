import type { SVGProps } from 'react';

const INK = '#111';
const PAPER = '#fff';
const TOP = '#f4f4f4';
const SIDE = '#dcdcdc';

/** The colours are fixed: the light body reads on both themes. */
export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-13.56 -127.04 161.04 161.04" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" {...props}>
      <g stroke="none">
        <path fill={PAPER} d="M0 -91Q0 -98 5.91 -101.76L35.01 -120.28Q40.92 -124.04 47.56 -121.83L127.28 -95.25Q133.92 -93.04 133.92 -86.04L133.92 -2.04Q133.92 4.96 128.01 8.72L98.91 27.24Q93 31 86.36 28.79L6.64 2.21Q0 0 0 -7Z" />
        <path fill={TOP} d="M3.79 -96.74Q0 -98 3.37 -100.15L35.01 -120.28Q40.92 -124.04 47.56 -121.83L130.13 -94.3Q133.92 -93.04 130.55 -90.89L93 -67Q93 -67 93 -67Z" />
        <path fill={SIDE} d="M93 -67Q93 -67 93 -67L130.55 -90.89Q133.92 -93.04 133.92 -89.04L133.92 -2.04Q133.92 4.96 128.01 8.72L96.37 28.85Q93 31 93 27Z" />
      </g>
      <path d="M2.85 -97.05L93 -67L131.39 -91.43M93 -67L93 28" />
      <path d="M0 -91Q0 -98 5.91 -101.76L35.01 -120.28Q40.92 -124.04 47.56 -121.83L127.28 -95.25Q133.92 -93.04 133.92 -86.04L133.92 -2.04Q133.92 4.96 128.01 8.72L98.91 27.24Q93 31 86.36 28.79L6.64 2.21Q0 0 0 -7Z" />
      <path fill={INK} d="M9.3 -78.9Q9.3 -85.9 15.94 -83.69L77.06 -63.31Q83.7 -61.1 83.7 -54.1L83.7 -9.1Q83.7 -2.1 77.06 -4.31L15.94 -24.69Q9.3 -26.9 9.3 -33.9Z" />
      <path strokeLinecap="butt" d="M50.22 0.74L79.98 10.66" />
      <path strokeWidth={4} d="M106.2 -59.4L106.2 -33.4M111.81 -62.97L111.81 -36.97M117.42 -66.54L117.42 -40.54M123.03 -70.11L123.03 -44.11" />
      <path stroke={PAPER} strokeWidth={7.5} strokeLinejoin="miter" strokeLinecap="butt" d="M67.89 -51.72L67.89 -33.87L28.83 -46.89M40.94 -55.45L28.83 -46.89L40.94 -30.25" />
    </svg>
  );
}
