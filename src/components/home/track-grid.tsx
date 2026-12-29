import { CardSpotlight } from '@/components/aceternity/card-spotlight';
import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

/** Cells in the first row on wide screens. */
const FIRST_ROW = 3;

/** One cell per field, and the whole cell is the link. Three cells then two on wide screens close the grid without gaps. */
export async function TrackGrid() {
  const { groups } = await getCurrentSite();
  return (
    <ul className="mt-8 grid border-s border-t sm:grid-cols-2 lg:grid-cols-6">
      {groups.map((group, index) => (
        <li
          key={group.id}
          className={cn('reveal border-e border-b sm:last:col-span-2', index < FIRST_ROW ? 'lg:col-span-2' : 'lg:col-span-3 lg:last:col-span-3')}
        >
          <CardSpotlight className="h-full">
            <group.icon className="absolute -end-10 -bottom-10 size-40 stroke-[0.15] text-fd-muted-foreground opacity-40 xl:-end-12 xl:-bottom-12 xl:size-56" aria-hidden />
            <div className="relative h-full p-6 md:p-8">
              <h3 className="text-xl font-semibold">
                <Link href={group.href} className="flex items-center justify-between gap-4 after:absolute after:inset-0">
                  {group.title}
                  <ArrowRight
                    className="size-5 shrink-0 text-fd-muted-foreground transition group-hover/spotlight:translate-x-1 group-hover/spotlight:text-fd-foreground motion-reduce:transition-none"
                    aria-hidden
                  />
                </Link>
              </h3>
              <p className={cn('mt-1.5 text-sm text-pretty text-fd-muted-foreground', index < FIRST_ROW && 'lg:min-h-10')}>{group.summary}</p>
              <ul className="mt-6 space-y-3 text-fd-muted-foreground">
                {group.tracks.map((track) => <li key={track.id}>{track.title}</li>)}
              </ul>
            </div>
          </CardSpotlight>
        </li>
      ))}
    </ul>
  );
}
