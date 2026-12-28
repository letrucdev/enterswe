'use client';
// Adapted from Aceternity UI: https://ui.aceternity.com/components/canvas-text
import { cn } from '@/lib/cn';
import { Fragment, useEffect, useRef, useState } from 'react';

/** Shares of the font size, so the lines look the same on a phone and on a wide screen. */
const LINE_GAP = 0.2;
const LINE_WIDTH = 0.03;
const CURVE = 1.1;

/** Motion that starts on its own has to end within five seconds (WCAG 2.2.2). */
const WAVE_MS = 5000;
const REST_PHASE = 1.2;

const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/** Draws the word with waves cut out of it and returns the function that stops it. */
function startWaves(canvas: HTMLCanvasElement, word: HTMLElement, onPainted: () => void) {
  const context = canvas.getContext('2d');
  // Without letter spacing the drawing is wider than the text, so the plain text stays.
  if (!context || !('letterSpacing' in context)) return;
  const ctx = context;
  const text = word.textContent ?? '';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let startedAt = 0;

  function draw(phase: number) {
    const { width, height } = canvas.getBoundingClientRect();
    const style = getComputedStyle(word);
    const size = parseFloat(style.fontSize);
    const ratio = window.devicePixelRatio;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    // Setting the size resets the context.
    ctx.scale(ratio, ratio);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;

    const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = ctx.measureText(text);
    ctx.fillText(text, 0, (height - ascent - descent) / 2 + ascent);

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = size * LINE_WIDTH;
    const first = Math.sin(phase) * size * CURVE;
    const second = Math.sin(phase + 0.5) * size * CURVE * 0.6;
    for (let y = -size; y < height + size; y += size * LINE_GAP) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(width * 0.33, y + first, width * 0.66, y + second, width, y);
      ctx.stroke();
    }
  }

  function tick(now: number) {
    const progress = Math.min((now - startedAt) / WAVE_MS, 1);
    draw(REST_PHASE + easeInOut(progress) * Math.PI * 2);
    frame = progress < 1 ? requestAnimationFrame(tick) : 0;
  }

  function play() {
    if (frame || reducedMotion.matches) return;
    startedAt = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const observer = new ResizeObserver(() => {
    if (!frame) draw(REST_PHASE);
  });
  let stopped = false;
  const { fontWeight, fontSize, fontFamily } = getComputedStyle(word);
  document.fonts.load(`${fontWeight} ${fontSize} ${fontFamily}`).then(() => {
    if (stopped) return;
    draw(REST_PHASE);
    onPainted();
    observer.observe(canvas);
    play();
  });
  word.addEventListener('pointerenter', play);

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    word.removeEventListener('pointerenter', play);
  };
}

function Word({ children }: { children: string }) {
  const textRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    if (!canvasRef.current || !textRef.current) return;
    return startWaves(canvasRef.current, textRef.current, () => setPainted(true));
  }, []);

  return (
    <span className="relative inline-block">
      <span ref={textRef} className={cn(painted && 'text-transparent')}>{children}</span>
      {/* The canvas is drawn in black, so the dark theme only has to invert it. */}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full dark:invert forced-colors:hidden" />
    </span>
  );
}

/** Text with waves running through the letters. They run once, and again when the pointer enters a word. */
export function CanvasText({ text }: { text: string }) {
  // One canvas per word, so the text still wraps on a phone.
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <Word>{word}</Word>
    </Fragment>
  ));
}
