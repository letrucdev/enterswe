import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { isOpen, type Track } from '@/lib/tracks';
import type { Messages } from '@/messages';
import Link from 'next/link';

const ROW = 'flex items-start gap-3 px-4 py-4';

function TrackRow({ track, texts }: { track: Track; texts: Messages['lesson'] }) {
  const Icon = track.icon;
  const open = isOpen(track);
  const content = (
    <>
      <Icon className="mt-1 size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-medium">{track.title}</span>
          <span className="text-xs text-fd-muted-foreground">{open ? texts.trackOpen : texts.trackPlanned}</span>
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

/** Every track by field, or the tracks of one field when `field` is the path of its page, without a language. */
export async function Roadmap({ field }: { field?: string }) {
  const { t, href, groups } = await getCurrentSite();
  if (field) {
    const group = groups.find((other) => other.href === href(field));
    if (!group) throw new Error(`Unknown field: ${field}`);
    return (
      <ul className="not-prose my-6 divide-y border">
        {group.tracks.map((track) => <TrackRow key={track.id} track={track} texts={t.lesson} />)}
      </ul>
    );
  }
  return (
    <div className="not-prose my-6 border">
      {groups.map((group) => (
        <div key={group.id} className="grid border-b last:border-b-0 md:grid-cols-[13rem_1fr]">
          <div className="p-4 max-md:border-b md:border-e">
            <Link href={group.href} className="font-medium underline underline-offset-4">{group.title}</Link>
            <p className="mt-1 text-sm text-fd-muted-foreground">{group.summary}</p>
          </div>
          <ul className="divide-y">
            {group.tracks.map((track) => <TrackRow key={track.id} track={track} texts={t.lesson} />)}
          </ul>
        </div>
      ))}
    </div>
  );
}
