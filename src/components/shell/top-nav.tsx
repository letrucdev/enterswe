'use client';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { useSite } from '@/components/site-context';
import { cn } from '@/lib/cn';
import { blogRoute, docsRoute, newsRoute } from '@/lib/shared';
import { isActive } from '@/lib/urls';
import { findTrack, isInTrack, type OpenTrack } from '@/lib/tracks';
import { NavigationMenu } from '@base-ui/react/navigation-menu';
import { usePathname } from 'fumadocs-core/framework';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { Brand } from './brand';
import { LanguageMenu } from './language-menu';
import { ThemeToggle } from './theme-toggle';

const LINK = 'group relative flex h-full items-center gap-1.5 px-2 text-sm font-medium whitespace-nowrap focus-visible:-outline-offset-8! max-[22rem]:px-1 sm:px-3 lg:px-4';
const ACTIVE = 'after:absolute after:inset-x-2 after:-bottom-px after:h-px after:bg-fd-foreground max-[22rem]:after:inset-x-1 sm:after:inset-x-3 lg:after:inset-x-4';

/** The inverted copy wipes in from the left on hover and stays while the menu is open. */
function Label({ children }: { children: string }) {
  return (
    <span className="relative">
      {children}
      <span
        aria-hidden
        className="absolute -inset-x-1 inset-y-0 bg-fd-foreground px-1 text-fd-background transition-[clip-path] duration-200 ease-out [clip-path:inset(0_100%_0_0)] group-hover:[clip-path:inset(0)] group-data-popup-open:[clip-path:inset(0)] motion-reduce:transition-none"
      >
        {children}
      </span>
    </span>
  );
}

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

function Menu() {
  const { t, href: toUrl, groups, openGroups } = useSite();
  const pathname = usePathname();
  const roadmapUrl = toUrl(docsRoute);
  const onRoadmap = isActive(roadmapUrl, pathname, true) && !findTrack(groups, pathname);
  /** Next to the tracks in the menu. */
  const pages = [
    { title: t.blog, href: toUrl(blogRoute) },
    { title: t.news, href: toUrl(newsRoute) },
  ];
  return (
    <NavigationMenu.Root aria-label={t.mainNavigation} className="h-full">
      <NavigationMenu.List className="flex h-full">
        <NavigationMenu.Item>
          <NavigationMenu.Link active={onRoadmap} render={<Link href={roadmapUrl} />} className={cn(LINK, onRoadmap && ACTIVE)}>
            <Label>{t.roadmap}</Label>
          </NavigationMenu.Link>
        </NavigationMenu.Item>
        {openGroups.map((group) => (
          <NavigationMenu.Item key={group.id} className="max-md:hidden">
            <NavigationMenu.Trigger className={cn(LINK, group.tracks.some((track) => isInTrack(track, pathname)) && ACTIVE)}>
              <Label>{group.title}</Label>
              <NavigationMenu.Icon className="text-fd-muted-foreground transition-transform data-popup-open:rotate-180 motion-reduce:transition-none">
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
        {pages.map(({ title, href }) => {
          const active = isActive(href, pathname, true);
          return (
            <NavigationMenu.Item key={href}>
              <NavigationMenu.Link active={active} render={<Link href={href} />} className={cn(LINK, active && ACTIVE)}>
                <Label>{title}</Label>
              </NavigationMenu.Link>
            </NavigationMenu.Item>
          );
        })}
      </NavigationMenu.List>
      <NavigationMenu.Portal>
        <NavigationMenu.Positioner align="start" collisionPadding={16} className="z-50">
          <NavigationMenu.Popup className="border bg-fd-popover text-fd-popover-foreground transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
            <NavigationMenu.Viewport />
          </NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>
  );
}

const BAR = 'sticky top-0 z-40 h-(--shell-header) border-b bg-fd-background';

/** Lines up with the centred column of the home page and carries its vertical lines. */
export function HomeNav() {
  const { href } = useSite();
  return (
    <header className={BAR}>
      <div className={cn(COLUMN, COLUMN_PADDING, 'flex h-full items-center justify-between border-x')}>
        <Link href={href('/')}><Brand /></Link>
        <div className="-me-2.5 flex h-full items-center">
          <Menu />
          <LanguageMenu />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

/** Lines up with the sidebar. Phones get the header of Fumadocs instead. */
export function DocsNav() {
  const { href } = useSite();
  return (
    <header className={cn(BAR, 'flex max-md:hidden')}>
      <Link href={href('/')} className="flex w-(--shell-sidebar) shrink-0 items-center border-e px-4"><Brand /></Link>
      <div className="flex flex-1 items-center justify-end pe-1.5">
        <Menu />
        <LanguageMenu />
        <ThemeToggle />
      </div>
    </header>
  );
}
