import { CardSpotlight } from '@/components/aceternity/card-spotlight';
import { cn } from '@/lib/cn';
import { allTracks, isOpen, type Track } from '@/lib/tracks';
import Link from 'next/link';

const FEATURED_ID = 'spring-boot';
/** Wide cells fill the rows that the single cells leave open. */
const WIDE_IDS = ['nodejs', 'sdd'];

const featuredFirst = [...allTracks].sort((a, b) => Number(b.id === FEATURED_ID) - Number(a.id === FEATURED_ID));

function TrackCell({ track }: { track: Track }) {
  const Icon = track.icon;
  const featured = track.id === FEATURED_ID;
  return (
    <li
      id={track.id}
      className={cn(
        'reveal scroll-mt-16 border-e border-b',
        featured && 'sm:col-span-2 lg:row-span-2',
        WIDE_IDS.includes(track.id) && 'sm:col-span-2',
      )}
    >
      <CardSpotlight className="h-full">
        {featured && <Icon className="absolute -end-10 -bottom-12 size-64 max-sm:hidden stroke-[0.15] text-fd-muted-foreground" aria-hidden />}
        <div className={cn('relative flex h-full min-h-40 flex-col p-5', featured && 'md:p-8')}>
          <span className="flex items-center justify-between gap-4 text-xs text-fd-muted-foreground">
            <Icon className={cn('size-5 text-fd-foreground', featured && 'size-7')} aria-hidden />
            {isOpen(track) ? 'Đã có bài' : 'Đang soạn'}
          </span>
          <h3 className={cn('mt-10 font-medium', featured && 'mt-auto pt-10 text-3xl font-semibold')}>
            {isOpen(track) ? (
              <Link href={track.href} className="after:absolute after:inset-0">{track.title}</Link>
            ) : (
              track.title
            )}
          </h3>
          <p className={cn('mt-1.5 text-sm text-fd-muted-foreground', featured && 'max-w-72 text-base')}>{track.summary}</p>
          {featured && track.stack && <p className="mt-4 font-mono text-xs text-fd-muted-foreground">{track.stack}</p>}
        </div>
      </CardSpotlight>
    </li>
  );
}

/** Every track as a cell. The rows of the grid close without gaps on every width. */
export function TrackGrid() {
  return (
    <ul className="mt-8 grid border-s border-t sm:grid-cols-2 lg:grid-cols-4">
      {featuredFirst.map((track) => <TrackCell key={track.id} track={track} />)}
    </ul>
  );
}
