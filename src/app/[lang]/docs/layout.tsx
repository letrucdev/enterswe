import { Sidebar } from '@/components/shell/sidebar';
import { DocsNav } from '@/components/shell/top-nav';
import { baseOptions } from '@/lib/layout.shared';
import { getCurrentSite } from '@/lib/current-site';
import { DocsLayout } from '@/components/ai/layout';
import { SidebarProvider, SidebarTrigger, useSidebar } from 'fumadocs-ui/layouts/docs/slots/sidebar';

export default async function Layout({ children }: LayoutProps<'/[lang]/docs'>) {
  const { source, href } = await getCurrentSite();
  return (
    <>
      <DocsNav />
      <DocsLayout
        tree={source.getPageTree()}
        {...baseOptions(href('/'))}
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
