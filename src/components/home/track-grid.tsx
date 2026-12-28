import { CardSpotlight } from '@/components/aceternity/card-spotlight';
import { cn } from '@/lib/cn';
import { isOpen, trackGroups, type Track } from '@/lib/tracks';
import Link from 'next/link';

/** Cells in the first row on wide screens. */
const FIRST_ROW = 3;

/** The stops of `RequestDemo` link to a track without lessons by its id. */
function TrackItem({ track }: { track: Track }) {
  if (!isOpen(track)) {
    return (
      <li id={track.id} className="scroll-mt-52 py-1.5 text-fd-muted-foreground">
        {track.title}
        <span className="sr-only"> (đang soạn)</span>
      </li>
    );
  }
  return (
    <li>
      <Link href={track.href} className="group/track flex items-baseline justify-between gap-4 py-1.5">
        <span className="font-medium underline decoration-fd-muted-foreground/50 underline-offset-4 transition-colors group-hover/track:decoration-current">
          {track.title}
        </span>
        <span className="shrink-0 text-xs text-fd-muted-foreground">Đã có bài</span>
      </Link>
    </li>
  );
}

/** One cell per field. Three cells then two on wide screens, so five fields close the grid without gaps. */
export function TrackGrid() {
  return (
    <ul className="mt-8 grid border-s border-t sm:grid-cols-2 lg:grid-cols-6">
      {trackGroups.map((group, index) => (
        <li
          key={group.title}
          className={cn('reveal border-e border-b sm:last:col-span-2', index < FIRST_ROW ? 'lg:col-span-2' : 'lg:col-span-3 lg:last:col-span-3')}
        >
          <CardSpotlight className="h-full">
            <div className="relative p-6 md:p-8">
              <h3 className="text-xl font-semibold">{group.title}</h3>
              <p className={cn('mt-1.5 text-sm text-pretty text-fd-muted-foreground', index < FIRST_ROW && 'lg:min-h-10')}>{group.summary}</p>
              <ul className="mt-6">
                {group.tracks.map((track) => <TrackItem key={track.id} track={track} />)}
              </ul>
            </div>
          </CardSpotlight>
        </li>
      ))}
    </ul>
  );
}
