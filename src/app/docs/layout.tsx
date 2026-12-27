import { Sidebar } from '@/components/shell/sidebar';
import { TopNav } from '@/components/shell/top-nav';
import { baseOptions } from '@/lib/layout.shared';
import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { SidebarProvider, SidebarTrigger, useSidebar } from 'fumadocs-ui/layouts/docs/slots/sidebar';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <>
      <TopNav />
      <DocsLayout
        tree={source.getPageTree()}
        {...baseOptions()}
        tabs={false}
        sidebar={{ collapsible: false }}
        slots={{ sidebar: { provider: SidebarProvider, root: Sidebar, trigger: SidebarTrigger, useSidebar } }}
        containerProps={{ className: 'md:[--fd-sidebar-width:var(--shell-sidebar)] [--fd-layout-width:100vw]' }}
      >
        {children}
      </DocsLayout>
    </>
  );
}
