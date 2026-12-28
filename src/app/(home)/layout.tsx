import { COLUMN } from '@/components/home/column';
import { HomeNav } from '@/components/shell/top-nav';
import { cn } from '@/lib/cn';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <HomeNav />
      <main className="relative w-full flex-1">
        <div aria-hidden className={cn(COLUMN, 'pointer-events-none absolute inset-0 border-x')} />
        {children}
      </main>
    </>
  );
}
