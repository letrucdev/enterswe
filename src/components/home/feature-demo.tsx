'use client';
import { useSite } from '@/components/site-context';
import { cn } from '@/lib/cn';
import { getTrackUrl, type TrackGroup, type TrackId } from '@/lib/tracks';
import type { ClientMessages } from '@/messages';
import { Pause, Play, RotateCcw, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';

interface Stop {
  title: string;
  icon: LucideIcon;
  text: string;
  /** The field of the track, as in the grid below. */
  field: string;
  href: string;
  /** The tool that prints the line below. */
  source: string;
  /** What the terminal prints when the feature gets here. */
  log: string;
}

const COMMAND = 'git switch -c feat/order-status';
const RESULT = 'https://example.com/orders/42';

/** One stop per field, in the order the work is done. The log of the first one is a text of the page. */
const STOPS = [
  { track: 'sdd', source: 'spec' },
  { track: 'git', source: 'git', log: 'commit "docs: add order status spec"' },
  { track: 'spring-boot', source: 'api', log: 'GET /orders/42 -> 200 {"status":"SHIPPED"}' },
  { track: 'react', source: 'ui', log: '<OrderStatus status="SHIPPED" />' },
  { track: 'ci-cd', source: 'ci', log: 'test passed, deployed' },
] as const satisfies { track: TrackId; source: string; log?: string }[];

function getStops(groups: TrackGroup[], { specLog, stops }: ClientMessages['demo']): Stop[] {
  return STOPS.map(({ track: id, source, ...rest }) => {
    const group = groups.find(({ tracks }) => tracks.some((track) => track.id === id))!;
    const track = group.tracks.find((item) => item.id === id)!;
    return { ...stops[source], source, log: 'log' in rest ? rest.log : specLog, icon: track.icon, field: group.title, href: getTrackUrl(groups, track) };
  });
}

const TICK_MS = 45;
const STOP_TICKS = 22;
/** One stop after another once the command is typed, then the result. */
const END = COMMAND.length + STOP_TICKS * (STOPS.length + 1);

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(subscribeToReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);
}

function LogLine({ shown, source, children }: { shown: boolean; source: string; children: string }) {
  return (
    <p className={cn('grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 transition-opacity motion-reduce:transition-none', !shown && 'opacity-0')}>
      <span className="text-fd-muted-foreground">{source}</span>
      <span className="break-words">{children}</span>
    </p>
  );
}

/** Types a command, then follows one feature through every field. Plays once. */
export function FeatureDemo() {
  const { t: { demo }, groups } = useSite();
  const stops = useMemo(() => getStops(groups, demo), [groups, demo]);
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(true);
  const now = reduced ? END : tick;
  const ended = now >= END;
  const running = playing && !ended;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setTick((value) => value + 1), TICK_MS);
    return () => clearInterval(timer);
  }, [running]);

  const reached = Math.floor((now - COMMAND.length) / STOP_TICKS);
  const position = Math.min(Math.max(reached, 0), STOPS.length - 1);

  function onControl() {
    if (ended) setTick(0);
    setPlaying(ended || !playing);
  }

  const [ControlIcon, controlText] = ended ? [RotateCcw, demo.replay] : playing ? [Pause, demo.stop] : [Play, demo.resume];

  return (
    <div className="grid lg:grid-cols-2">
      <div className="flex min-w-0 flex-col max-lg:border-b lg:border-e">
        <div className="flex h-11 items-center justify-between border-b ps-4 text-sm md:ps-10">
          {demo.title}
          {!reduced && (
            <button
              type="button"
              onClick={onControl}
              className="flex h-full items-center gap-2 border-s px-4 text-fd-muted-foreground transition-colors hover:text-fd-foreground"
            >
              <ControlIcon className="size-3.5" aria-hidden />
              {controlText}
            </button>
          )}
        </div>
        <div className="flex-1 space-y-2 p-4 md:ps-10 font-mono text-[0.8125rem] leading-6">
          <p className="break-all">
            <span className="text-fd-muted-foreground" aria-hidden>$ </span>
            <span className="sr-only">{COMMAND}</span>
            <span aria-hidden>{COMMAND.slice(0, now)}</span>
            {!ended && <span className="ms-0.5 inline-block h-4 w-2 translate-y-0.5 bg-fd-foreground" aria-hidden />}
          </p>
          {stops.map((stop, i) => (
            <LogLine key={stop.title} shown={reached >= i} source={stop.source}>{stop.log}</LogLine>
          ))}
          <LogLine shown={reached >= STOPS.length} source="live">{RESULT}</LogLine>
        </div>
      </div>
      <ol className="relative" aria-label={demo.label}>
        <span className="absolute inset-y-9 start-[1.4375rem] w-px bg-fd-border" aria-hidden />
        <span
          className="absolute start-5 top-[2.0625rem] z-10 size-[0.4375rem] bg-fd-foreground transition-transform duration-500 motion-reduce:transition-none"
          style={{ transform: `translateY(calc(${position} * var(--stop-height)))` }}
          aria-hidden
        />
        {stops.map((stop, i) => <StopRow key={stop.title} stop={stop} active={i === position} />)}
      </ol>
    </div>
  );
}

function StopRow({ stop, active }: { stop: Stop; active: boolean }) {
  const Icon = stop.icon;
  return (
    <li className="[&:last-child>*]:border-b-0">
      <Link
        href={stop.href}
        className={cn(
          'flex h-(--stop-height) items-center gap-3 border-b ps-12 pe-4 transition-colors hover:bg-fd-accent md:pe-10',
          active && 'bg-fd-accent',
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-4">
            <span className="text-sm font-medium">{stop.title}</span>
            <span className="text-xs text-fd-muted-foreground">{stop.field}</span>
          </span>
          <span className="block text-sm text-fd-muted-foreground">{stop.text}</span>
        </span>
      </Link>
    </li>
  );
}
