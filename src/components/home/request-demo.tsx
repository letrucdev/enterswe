'use client';
import { cn } from '@/lib/cn';
import { allTracks, isOpen } from '@/lib/tracks';
import { Globe, Pause, Play, RotateCcw, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';

interface Hop {
  title: string;
  icon: LucideIcon;
  text: string;
  /** The program that prints the line below. */
  source: string;
  /** What the terminal prints when the request gets here. */
  log: string;
  href?: string;
}

const COMMAND = 'curl https://api.example.com/orders/42';
const RESPONSE = '200 OK  {"id":42,"status":"SHIPPED"}';

/** A stop leads to its track, or to the track's row in the roadmap below while it has no lessons. */
function trackHop(id: string, hop: Omit<Hop, 'icon' | 'href'>): Hop {
  const track = allTracks.find((item) => item.id === id);
  if (!track) throw new Error(`Unknown track: ${id}`);
  return { ...hop, icon: track.icon, href: isOpen(track) ? track.href : `#${id}` };
}

const HOPS: Hop[] = [
  { title: 'Client', icon: Globe, text: 'Gửi request và đợi câu trả lời.', source: 'client', log: 'GET /orders/42' },
  trackHop('network', { title: 'DNS', text: 'Đổi tên miền thành địa chỉ IP.', source: 'dns', log: 'api.example.com -> 203.0.113.10' }),
  trackHop('nginx', { title: 'Nginx', text: 'Giải mã TLS, chuyển request vào trong.', source: 'nginx', log: 'proxy_pass http://app:8080' }),
  trackHop('spring-boot', { title: 'Ứng dụng', text: 'Kiểm tra quyền, chạy quy tắc nghiệp vụ.', source: 'app', log: 'OrderController.findById(42)' }),
  trackHop('sql', { title: 'Database', text: 'Tìm đúng một dòng nhờ khóa chính.', source: 'db', log: 'SELECT * FROM orders WHERE id = 42' }),
];

const TICK_MS = 45;
const HOP_TICKS = 22;
/** One stop after the command is typed, then the way back with the response. */
const END = COMMAND.length + HOP_TICKS * (HOPS.length + 1);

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
    <p className={cn('grid grid-cols-[4.5rem_1fr] gap-2 transition-opacity motion-reduce:transition-none', !shown && 'opacity-0')}>
      <span className="text-fd-muted-foreground">{source}</span>
      <span className="break-words">{children}</span>
    </p>
  );
}

/** Types a command, then follows its request through every stop. Plays once. */
export function RequestDemo() {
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

  const reached = Math.floor((now - COMMAND.length) / HOP_TICKS);
  const answered = reached >= HOPS.length;
  const position = answered ? 0 : Math.max(reached, 0);

  function onControl() {
    if (ended) setTick(0);
    setPlaying(ended || !playing);
  }

  const [ControlIcon, controlText] = ended ? [RotateCcw, 'Chạy lại'] : playing ? [Pause, 'Dừng'] : [Play, 'Chạy tiếp'];

  return (
    <div className="grid lg:grid-cols-2">
      <div className="flex min-w-0 flex-col max-lg:border-b lg:border-e">
        <div className="flex h-11 items-center justify-between border-b ps-4 text-sm md:ps-10">
          Terminal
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
          {HOPS.map((hop, i) => (
            <LogLine key={hop.title} shown={reached >= i} source={hop.source}>{hop.log}</LogLine>
          ))}
          <LogLine shown={answered} source="client">{RESPONSE}</LogLine>
        </div>
      </div>
      <ol className="relative" aria-label="Các chặng một request đi qua">
        <span className="absolute inset-y-9 start-[1.4375rem] w-px bg-fd-border" aria-hidden />
        <span
          className="absolute start-5 top-[2.0625rem] z-10 size-[0.4375rem] bg-fd-foreground transition-transform duration-500 motion-reduce:transition-none"
          style={{ transform: `translateY(calc(${position} * var(--hop-height)))` }}
          aria-hidden
        />
        {HOPS.map((hop, i) => <HopRow key={hop.title} hop={hop} active={i === position} />)}
      </ol>
    </div>
  );
}

function HopRow({ hop, active }: { hop: Hop; active: boolean }) {
  const Icon = hop.icon;
  const className = cn(
    'flex h-(--hop-height) items-center gap-3 border-b ps-12 pe-4 transition-colors',
    active && 'bg-fd-accent',
  );
  const content = (
    <>
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0">
        <span className="block text-sm font-medium">{hop.title}</span>
        <span className="block text-sm text-fd-muted-foreground">{hop.text}</span>
      </span>
    </>
  );
  return (
    <li className="[&:last-child>*]:border-b-0">
      {hop.href ? (
        <Link href={hop.href} className={cn(className, 'hover:bg-fd-accent')}>{content}</Link>
      ) : (
        <div className={className}>{content}</div>
      )}
    </li>
  );
}
