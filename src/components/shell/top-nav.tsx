'use client';
import { cn } from '@/lib/cn';
import { appName, docsRoute } from '@/lib/shared';
import { findTrack, isInTrack, openGroups, type OpenTrack } from '@/lib/tracks';
import { NavigationMenu } from '@base-ui/react/navigation-menu';
import { Blocks, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from './theme-toggle';

const CELL =
  'relative flex h-full items-center gap-2 border-e px-5 font-mono text-xs uppercase text-fd-muted-foreground transition-colors hover:text-fd-foreground data-popup-open:bg-fd-accent data-popup-open:text-fd-foreground';
const ACTIVE = 'text-fd-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-fd-foreground';

function TrackLink({ track, active }: { track: OpenTrack; active: boolean }) {
  const Icon = track.icon;
  return (
    <NavigationMenu.Link
      active={active}
      closeOnClick
      render={<Link href={track.href} />}
      className={cn('flex w-80 items-start gap-3 p-4 transition-colors hover:bg-fd-accent', active && 'bg-fd-accent')}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        <span className="block text-sm font-medium">{track.title}</span>
        <span className="mt-1 block text-sm text-fd-muted-foreground">{track.summary}</span>
      </span>
    </NavigationMenu.Link>
  );
}

export function TopNav() {
  const pathname = usePathname();
  const onRoadmap = pathname.startsWith(docsRoute) && !findTrack(pathname);
  return (
    <header className="sticky top-0 z-40 flex h-11 border-b bg-fd-background max-md:hidden">
      <Link href="/" className="flex w-(--shell-sidebar) shrink-0 items-center gap-2 border-e px-4 font-mono text-sm font-medium uppercase">
        <Blocks className="size-4" aria-hidden />
        {appName}
      </Link>
      <NavigationMenu.Root aria-label="Điều hướng chính" className="flex-1">
        <NavigationMenu.List className="flex h-full">
          <NavigationMenu.Item>
            <NavigationMenu.Link active={onRoadmap} render={<Link href={docsRoute} />} className={cn(CELL, onRoadmap && ACTIVE)}>
              Lộ trình
            </NavigationMenu.Link>
          </NavigationMenu.Item>
          {openGroups.map((group) => (
            <NavigationMenu.Item key={group.title}>
              <NavigationMenu.Trigger className={cn(CELL, group.tracks.some((track) => isInTrack(track, pathname)) && ACTIVE)}>
                {group.title}
                <NavigationMenu.Icon className="transition-transform data-popup-open:rotate-180 motion-reduce:transition-none">
                  <ChevronDown className="size-3.5" aria-hidden />
                </NavigationMenu.Icon>
              </NavigationMenu.Trigger>
              <NavigationMenu.Content>
                <ul className="divide-y">
                  {group.tracks.map((track) => (
                    <li key={track.id}><TrackLink track={track} active={isInTrack(track, pathname)} /></li>
                  ))}
                </ul>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          ))}
        </NavigationMenu.List>
        <NavigationMenu.Portal>
          <NavigationMenu.Positioner align="start" className="z-50">
            <NavigationMenu.Popup className="border bg-fd-popover text-fd-popover-foreground transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
              <NavigationMenu.Viewport />
            </NavigationMenu.Popup>
          </NavigationMenu.Positioner>
        </NavigationMenu.Portal>
      </NavigationMenu.Root>
      <div className="flex items-center border-s px-1"><ThemeToggle /></div>
    </header>
  );
}
