'use client';
import { cn } from '@/lib/cn';
import { blogRoute, docsRoute, newsRoute } from '@/lib/shared';
import { findTrack, openGroups, type OpenTrack } from '@/lib/tracks';
import type * as PageTree from 'fumadocs-core/page-tree';
import { SidebarDrawerContent, SidebarDrawerOverlay, SidebarTrigger } from 'fumadocs-ui/components/sidebar/base';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { useTreeContext, useTreePath } from 'fumadocs-ui/contexts/tree';
import { ChevronDown, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ThemeToggle } from './theme-toggle';

const openTracks = openGroups.flatMap((group) => group.tracks);

function SearchRow() {
  const { setOpenSearch } = useSearchContext();
  return (
    <button
      type="button"
      onClick={() => setOpenSearch(true)}
      className="flex h-10 w-full shrink-0 items-center gap-2.5 border-b px-4 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground"
    >
      <Search className="size-3.5" />
      Tìm kiếm
      <kbd className="ms-auto border px-1.5 font-mono text-[0.6875rem]">Ctrl K</kbd>
    </button>
  );
}

function Item({ item, nested }: { item: PageTree.Item; nested?: boolean }) {
  const active = usePathname() === item.url;
  return (
    <Link
      href={item.url}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex min-h-9 items-center gap-2.5 px-4 py-1 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground [&_svg]:size-3.5 [&_svg]:shrink-0',
        nested && 'ps-9.5',
        active && 'bg-fd-accent text-fd-foreground',
      )}
    >
      {item.icon}
      <span className="min-w-0">{item.name}</span>
    </Link>
  );
}

function Nodes({ nodes, nested }: { nodes: PageTree.Node[]; nested?: boolean }) {
  return nodes.map((node, i) => {
    if (node.type === 'page') return <Item key={node.url} item={node} nested={nested} />;
    if (node.type === 'separator')
      return <p key={i} className="px-4 pb-1 pt-3 text-xs text-fd-muted-foreground/80">{node.name}</p>;
    return (
      <div key={node.$id ?? i}>
        {node.index ? <Item item={node.index} /> : <p className="px-4 py-1.5 text-sm">{node.name}</p>}
        <Nodes nodes={node.children} nested />
      </div>
    );
  });
}

function Group({ folder, open, onToggle }: { folder: PageTree.Folder; open: boolean; onToggle: () => void }) {
  return (
    <div className="border-b">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={cn(
          'flex h-10 w-full items-center gap-2.5 px-4 text-sm font-medium text-fd-foreground/80 transition-colors hover:text-fd-foreground [&_svg]:size-4 [&_svg]:shrink-0',
          open && 'text-fd-foreground',
        )}
      >
        {folder.icon}
        {folder.name}
        <ChevronDown className={cn('ms-auto size-3.5! text-fd-muted-foreground transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="pb-2">
          {folder.index && <Item item={folder.index} />}
          <Nodes nodes={folder.children} />
        </div>
      )}
    </div>
  );
}

/** The top bar is hidden on phones, so the drawer has its own way to change track. */
function TrackSwitcher({ current }: { current: OpenTrack | undefined }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="shrink-0 border-b md:hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-11 w-full items-center gap-2.5 px-4 text-sm font-medium"
      >
        {current?.title ?? 'Lộ trình'}
        <span className="ms-auto text-xs font-normal text-fd-muted-foreground">Đổi mảng</span>
        <ChevronDown className={cn('size-3.5 text-fd-muted-foreground transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div className="border-t py-1">
          <SwitchLink href={docsRoute} active={!current}>Lộ trình</SwitchLink>
          {openTracks.map((track) => (
            <SwitchLink key={track.id} href={track.href} active={track.id === current?.id}>{track.title}</SwitchLink>
          ))}
          <SwitchLink href={blogRoute} active={false}>Blog</SwitchLink>
          <SwitchLink href={newsRoute} active={false}>Tin tức</SwitchLink>
        </div>
      )}
    </div>
  );
}

function SwitchLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link href={href} className={cn('flex min-h-11 items-center px-4 text-sm text-fd-muted-foreground', active && 'bg-fd-accent text-fd-foreground')}>
      {children}
    </Link>
  );
}

function Body() {
  const { root } = useTreeContext();
  const path = useTreePath();
  const track = findTrack(usePathname());
  const current = root.children.find((node) => node.type === 'folder' && path.some((p) => p.$id === node.$id))?.$id;
  const [state, setState] = useState({ current, open: current });
  // Moving to a page of another group opens that group.
  if (state.current !== current) setState({ current, open: current });
  return (
    <>
      <TrackSwitcher current={track} />
      <SearchRow />
      <nav aria-label={`Mục lục ${track?.title ?? 'lộ trình'}`} className="flex-1 overflow-y-auto overscroll-contain">
        {root.children.map((node, i) =>
          node.type === 'folder' ? (
            <Group
              key={node.$id}
              folder={node}
              open={state.open === node.$id}
              onToggle={() => setState({ current, open: state.open === node.$id ? undefined : node.$id })}
            />
          ) : (
            <div key={node.$id ?? i} className={cn(root.children[i + 1]?.type === 'folder' && 'border-b')}><Nodes nodes={[node]} /></div>
          ),
        )}
      </nav>
      <div className={cn('flex min-h-9 shrink-0 items-center justify-between border-t ps-4 pe-2 text-xs text-fd-muted-foreground', !track?.stack && 'md:hidden')}>
        {track?.stack}
        <span className="ms-auto md:hidden"><ThemeToggle /></span>
      </div>
    </>
  );
}

export function Sidebar() {
  return (
    <>
      <aside className="sticky top-(--fd-docs-row-1) flex h-[calc(100dvh-var(--fd-docs-row-1))] flex-col border-e bg-fd-background [grid-area:sidebar] max-md:hidden">
        <Body />
      </aside>
      <SidebarDrawerOverlay className="fixed inset-0 z-40 bg-black/60 data-[state=closed]:animate-fd-fade-out data-[state=open]:animate-fd-fade-in" />
      <SidebarDrawerContent className="fixed inset-y-0 end-0 z-40 flex w-[85%] max-w-[360px] flex-col border-s bg-fd-background data-[state=closed]:animate-fd-sidebar-out data-[state=open]:animate-fd-sidebar-in">
        <div className="flex h-12 shrink-0 items-center justify-between border-b ps-4 pe-2 text-sm font-semibold">
          Mục lục
          <SidebarTrigger aria-label="Đóng mục lục" className="grid size-9 place-items-center">
            <X className="size-4" />
          </SidebarTrigger>
        </div>
        <Body />
      </SidebarDrawerContent>
    </>
  );
}
