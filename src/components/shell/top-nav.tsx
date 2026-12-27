'use client';
import { appName, navLinks } from '@/lib/shared';
import { cn } from '@/lib/cn';
import { Blocks } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

function isActive(match: string, pathname: string) {
  if (match !== 'root') return pathname.startsWith(match);
  return pathname.startsWith('/docs') && !navLinks.some((l) => l.match !== 'root' && pathname.startsWith(l.match));
}

export function TopNav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 flex h-11 border-b bg-fd-background max-md:hidden">
      <Link href="/" className="flex w-(--shell-sidebar) shrink-0 items-center gap-2 border-e px-4 font-mono text-sm font-medium uppercase">
        <Blocks className="size-4" aria-hidden />
        {appName}
      </Link>
      <nav aria-label="Điều hướng chính" className="flex flex-1">
        {navLinks.map((link) => {
          const active = isActive(link.match, pathname);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex flex-1 items-center justify-center border-e font-mono text-xs uppercase text-fd-muted-foreground transition-colors last:border-e-0 hover:text-fd-foreground',
                active && 'text-fd-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-fd-foreground',
              )}
            >
              {link.text}
            </Link>
          );
        })}
      </nav>
      <Link href="/docs/fresher/project/spec" className="flex items-center bg-fd-primary px-5 font-mono text-xs uppercase text-fd-primary-foreground transition-opacity hover:opacity-85">
        Vào dự án
      </Link>
    </header>
  );
}
