'use client';
import { cn } from '@/lib/cn';
import { useEffect, useRef } from 'react';

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}[]<>/=+*$#:;';
const CELL_PX = 20;
const FONT_PX = 13;

/** Share of the cells that show a character at rest. */
const DENSITY = 0.45;
const REST_ALPHA = 0.16;

const TRAIL_RADIUS_PX = 64;
const TRAIL_ALPHA = 0.9;
const TRAIL_FADE_MS = 900;
const SCRAMBLES_PER_SECOND = 8;

const DROPS_PER_COLUMN = 0.12;
const DROP_CELLS_PER_SECOND = 12;
const DROP_LENGTH = 9;
const DROP_ALPHA = 0.5;
/** Motion that starts on its own has to end within five seconds (WCAG 2.2.2). */
const RAIN_MS = 5000;
const RAIN_FADE_MS = 800;

/** The field is empty behind the text: 0 is the center of the area, 1 the middle of its edges. */
const CLEAR_UNTIL = 0.6;
const FULL_FROM = 1.15;
/** The trail stays visible behind the text, only fainter. */
const TRAIL_MIN_PRESENCE = 0.45;

const MAX_FRAME_MS = 50;

const randomCharacter = () => CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];

/** From 0 behind the text to 1 at the edges. Takes shares of the width and the height. */
function presenceAt(x: number, y: number) {
  const distance = Math.hypot(x - 0.5, y - 0.5) * 2;
  return Math.min(Math.max((distance - CLEAR_UNTIL) / (FULL_FROM - CLEAR_UNTIL), 0), 1);
}

/** Draws the field on the canvas and returns the function that stops it. */
function startField(canvas: HTMLCanvasElement, area: HTMLElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const font = `${FONT_PX}px ${getComputedStyle(canvas).fontFamily}`;

  let cols = 0;
  let rows = 0;
  let left = 0;
  let cells: { character: string; presence: number; rest: number; heat: number; rain: number }[] = [];
  let drops: { col: number; row: number }[] = [];
  let pointer: { x: number; y: number } | undefined;
  let rainUntil = 0;
  let lastFrame = 0;
  let frame = 0;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    cells.forEach((cell, i) => {
      const alpha = Math.max(
        Math.max(cell.rest, cell.rain) * cell.presence,
        cell.heat * TRAIL_ALPHA * Math.max(cell.presence, TRAIL_MIN_PRESENCE),
      );
      if (alpha < 0.01) return;
      ctx.globalAlpha = alpha;
      ctx.fillText(cell.character, left + ((i % cols) + 0.5) * CELL_PX, (Math.floor(i / cols) + 0.5) * CELL_PX);
    });
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    // Setting the size resets the context.
    ctx.scale(ratio, ratio);
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    cols = Math.floor(width / CELL_PX);
    rows = Math.ceil(height / CELL_PX);
    left = (width - cols * CELL_PX) / 2;
    cells = Array.from({ length: cols * rows }, (_, i) => ({
      character: randomCharacter(),
      presence: presenceAt(((i % cols) + 0.5) / cols, (Math.floor(i / cols) + 0.5) / rows),
      rest: Math.random() < DENSITY ? REST_ALPHA : 0,
      heat: 0,
      rain: 0,
    }));
    drops = Array.from({ length: Math.ceil(cols * DROPS_PER_COLUMN) }, () => ({
      col: Math.floor(Math.random() * cols),
      row: (Math.random() - 0.5) * 2 * rows,
    }));
    draw();
  }

  function moveDrops(now: number, elapsed: number) {
    for (const cell of cells) cell.rain = 0;
    const strength = Math.min(Math.max((rainUntil - now) / RAIN_FADE_MS, 0), 1);
    if (strength === 0) return;
    for (const drop of drops) {
      drop.row += (elapsed / 1000) * DROP_CELLS_PER_SECOND;
      if (drop.row - DROP_LENGTH > rows) {
        drop.row = -Math.random() * rows;
        drop.col = Math.floor(Math.random() * cols);
      }
      for (let i = 0; i < DROP_LENGTH; i++) {
        const row = Math.floor(drop.row) - i;
        if (row < 0 || row >= rows) continue;
        const cell = cells[row * cols + drop.col];
        cell.rain = Math.max(cell.rain, DROP_ALPHA * (1 - i / DROP_LENGTH) * strength);
      }
    }
  }

  function tick(now: number) {
    const elapsed = Math.min(now - lastFrame, MAX_FRAME_MS);
    lastFrame = now;
    moveDrops(now, elapsed);
    let warm = false;
    for (const cell of cells) {
      if (cell.heat === 0) continue;
      cell.heat = Math.max(cell.heat - elapsed / TRAIL_FADE_MS, 0);
      if (Math.random() < (elapsed / 1000) * SCRAMBLES_PER_SECOND) cell.character = randomCharacter();
      warm = true;
    }
    draw();
    frame = warm || now < rainUntil ? requestAnimationFrame(tick) : 0;
  }

  function run() {
    rainUntil = performance.now() + RAIN_MS;
    if (frame) return;
    lastFrame = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function heatAround(x: number, y: number) {
    const reach = Math.ceil(TRAIL_RADIUS_PX / CELL_PX);
    const centerCol = Math.floor((x - left) / CELL_PX);
    const centerRow = Math.floor(y / CELL_PX);
    for (let row = Math.max(centerRow - reach, 0); row <= Math.min(centerRow + reach, rows - 1); row++) {
      for (let col = Math.max(centerCol - reach, 0); col <= Math.min(centerCol + reach, cols - 1); col++) {
        const distance = Math.hypot(left + (col + 0.5) * CELL_PX - x, (row + 0.5) * CELL_PX - y);
        const cell = cells[row * cols + col];
        cell.heat = Math.max(cell.heat, 1 - distance / TRAIL_RADIUS_PX);
      }
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (reducedMotion.matches) return;
    const box = canvas.getBoundingClientRect();
    const to = { x: event.clientX - box.left, y: event.clientY - box.top };
    const from = pointer ?? to;
    // A fast pointer skips cells between two events.
    const steps = Math.max(Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / CELL_PX), 1);
    for (let i = 1; i <= steps; i++) {
      heatAround(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps);
    }
    pointer = to;
    run();
  }

  function onPointerLeave() {
    pointer = undefined;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.fonts.load(font).then(draw);
  area.addEventListener('pointermove', onPointerMove);
  area.addEventListener('pointerleave', onPointerLeave);
  if (!reducedMotion.matches) run();

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    area.removeEventListener('pointermove', onPointerMove);
    area.removeEventListener('pointerleave', onPointerLeave);
  };
}

/** Faint characters that light up behind the pointer. Fills its positioned parent. Decoration only. */
export function CharacterField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas?.parentElement) return;
    return startField(canvas, canvas.parentElement);
  }, []);

  // The canvas is drawn in black, so the dark theme only has to invert it.
  return <canvas ref={ref} aria-hidden className={cn('pointer-events-none absolute inset-0 size-full font-mono dark:invert', className)} />;
}
