import { cn } from '@/lib/cn';
import { isOpen, trackGroups, type Track } from '@/lib/tracks';
import Link from 'next/link';

const ROW = 'flex items-start gap-3 px-4 py-4';

function TrackRow({ track }: { track: Track }) {
  const Icon = track.icon;
  const open = isOpen(track);
  const content = (
    <>
      <Icon className="mt-1 size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-medium">{track.title}</span>
          <span className="text-xs text-fd-muted-foreground">{open ? 'Đã có bài' : 'Đang soạn'}</span>
        </span>
        <span className="mt-1 block text-sm text-fd-muted-foreground">{track.summary}</span>
      </span>
    </>
  );
  return (
    <li id={track.id} className="scroll-mt-20">
      {open ? (
        <Link href={track.href} className={cn(ROW, 'transition-colors hover:bg-fd-accent')}>{content}</Link>
      ) : (
        <div className={ROW}>{content}</div>
      )}
    </li>
  );
}

/** Every track by field, or the tracks of one field when `field` is the address of its page. */
export function Roadmap({ field }: { field?: string }) {
  if (field) {
    const group = trackGroups.find(({ href }) => href === field);
    if (!group) throw new Error(`Unknown field: ${field}`);
    return (
      <ul className="not-prose my-6 divide-y border">
        {group.tracks.map((track) => <TrackRow key={track.id} track={track} />)}
      </ul>
    );
  }
  return (
    <div className="not-prose my-6 border">
      {trackGroups.map((group) => (
        <div key={group.title} className="grid border-b last:border-b-0 md:grid-cols-[13rem_1fr]">
          <div className="p-4 max-md:border-b md:border-e">
            <Link href={group.href} className="font-medium underline underline-offset-4">{group.title}</Link>
            <p className="mt-1 text-sm text-fd-muted-foreground">{group.summary}</p>
          </div>
          <ul className="divide-y">
            {group.tracks.map((track) => <TrackRow key={track.id} track={track} />)}
          </ul>
        </div>
      ))}
    </div>
  );
}
