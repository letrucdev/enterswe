'use client';
import { cn } from '@/lib/cn';
import type * as PageTree from 'fumadocs-core/page-tree';
import { SidebarDrawerContent, SidebarDrawerOverlay, SidebarTrigger } from 'fumadocs-ui/components/sidebar/base';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { useTreeContext, useTreePath } from 'fumadocs-ui/contexts/tree';
import { ChevronDown, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ThemeToggle } from './theme-toggle';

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
  // The address of a page ends with a slash (trailingSlash), its URL in the page tree does not.
  const active = usePathname().replace(/\/$/, '') === item.url;
  return (
    <Link
      href={item.url}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex min-h-8 items-center gap-2.5 px-4 py-1 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground [&_svg]:size-3.5 [&_svg]:shrink-0',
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

function Body() {
  const { full } = useTreeContext();
  const path = useTreePath();
  const folders = full.children.filter((n): n is PageTree.Folder => n.type === 'folder');
  const current = folders.find((f) => path.some((p) => p.$id === f.$id))?.$id;
  const [state, setState] = useState({ current, open: current });
  // Moving to a page of another group opens that group.
  if (state.current !== current) setState({ current, open: current });
  return (
    <>
      <SearchRow />
      <nav aria-label="Mục lục khóa học" className="flex-1 overflow-y-auto overscroll-contain">
        {folders.map((folder) => (
          <Group
            key={folder.$id}
            folder={folder}
            open={state.open === folder.$id}
            onToggle={() => setState({ current, open: state.open === folder.$id ? undefined : folder.$id })}
          />
        ))}
      </nav>
      <div className="flex shrink-0 items-center justify-between border-t ps-4 pe-2 text-xs text-fd-muted-foreground">
        Spring Boot 4.2, Java 21
        <ThemeToggle />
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
        <div className="flex h-12 shrink-0 items-center justify-between border-b ps-4 pe-2 font-mono text-sm uppercase">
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
