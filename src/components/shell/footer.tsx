import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { cn } from '@/lib/cn';
import { appDescription, blogAuthor, blogFeedRoute, blogRoute, docsRoute, newsRoute, repositoryUrl } from '@/lib/shared';
import { trackGroups } from '@/lib/tracks';
import Link from 'next/link';
import { Brand } from './brand';

const SECTIONS = [
  { title: 'Các mảng', links: trackGroups.map(({ title, href }) => ({ title, href })) },
  {
    title: 'Bắt đầu',
    links: [
      { title: 'Lộ trình', href: docsRoute },
      { title: 'Cách học', href: `${docsRoute}/how-to-learn` },
      { title: 'Blog', href: blogRoute },
      { title: 'Tin tức', href: newsRoute },
    ],
  },
  {
    title: 'Theo dõi',
    links: [
      { title: 'RSS của blog', href: blogFeedRoute },
      { title: 'Mã nguồn trên GitHub', href: repositoryUrl },
    ],
  },
];

const LINK = 'transition-colors hover:text-fd-foreground';

export function Footer() {
  return (
    <footer className="border-t text-sm">
      <div className={cn(COLUMN, COLUMN_PADDING, 'border-x')}>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href="/" className="inline-block"><Brand /></Link>
            <p className="mt-3 max-w-xs text-pretty text-fd-muted-foreground">{appDescription}</p>
          </div>
          {SECTIONS.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <p className="font-medium">{section.title}</p>
              <ul className="mt-2 text-fd-muted-foreground">
                {section.links.map(({ title, href }) => (
                  <li key={href}><FooterLink href={href}>{title}</FooterLink></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="border-t py-5 text-fd-muted-foreground">
          Viết bởi <a href={blogAuthor.url} className={cn(LINK, 'underline underline-offset-4')}>{blogAuthor.name}</a>
        </p>
      </div>
    </footer>
  );
}

/** The feed and other sites are not pages of the app, so the router must not open them. */
function FooterLink({ href, children }: { href: string; children: string }) {
  const className = cn(LINK, 'inline-block py-1.5');
  if (href === blogFeedRoute || !href.startsWith('/')) return <a href={href} className={className}>{children}</a>;
  return <Link href={href} className={className}>{children}</Link>;
}
