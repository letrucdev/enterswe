import { TopNav } from '@/components/shell/top-nav';
import { appName } from '@/lib/shared';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <TopNav />
      <p className="flex h-12 items-center border-b px-4 font-mono text-sm font-medium uppercase md:hidden">{appName}</p>
      {children}
    </>
  );
}
