import { ThemeToggle } from '@/components/shell/theme-toggle';
import { TopNav } from '@/components/shell/top-nav';
import { appName } from '@/lib/shared';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <TopNav />
      <header className="flex h-12 items-center justify-between border-b ps-4 pe-2 md:hidden">
        <p className="font-mono text-sm font-medium uppercase">{appName}</p>
        <ThemeToggle />
      </header>
      {children}
    </>
  );
}
