import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { cn } from '@/lib/cn';
import { getCurrentSite } from '@/lib/current-site';
import { blogAuthor, blogFeedRoute, blogRoute, docsRoute, newsRoute, repositoryUrl } from '@/lib/shared';
import type { Site } from '@/lib/site';
import Link from 'fumadocs-core/link';
import { Brand } from './brand';
import { LanguageMenu } from './language-menu';
import { ThemeToggle } from './theme-toggle';

const getSections = ({ t, href, groups }: Site) => [
  { title: t.home.tracks, links: groups.map((group) => ({ title: group.title, href: group.href })) },
  {
    title: t.footer.start,
    links: [
      { title: t.client.roadmap, href: href(docsRoute) },
      { title: t.home.howToLearn, href: href(`${docsRoute}/how-to-learn`) },
      { title: t.client.blog, href: href(blogRoute) },
      { title: t.client.news, href: href(newsRoute) },
    ],
  },
  {
    title: t.footer.follow,
    links: [
      { title: t.footer.feed, href: href(blogFeedRoute) },
      { title: t.footer.source, href: repositoryUrl },
    ],
  },
];

const LINK = 'transition-colors hover:text-fd-foreground';

export async function Footer() {
  const site = await getCurrentSite();
  const { t, href } = site;
  return (
    <footer className="border-t text-sm">
      <div className={cn(COLUMN, COLUMN_PADDING, 'border-x')}>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href={href('/')} className="inline-block"><Brand /></Link>
            <p className="mt-3 max-w-xs text-pretty text-fd-muted-foreground">{t.site.description}</p>
            <div className="-ms-2 mt-3 flex items-center"><LanguageMenu fullName /><ThemeToggle /></div>
          </div>
          {getSections(site).map((section) => (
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
          {t.footer.writtenBy} <Link href={blogAuthor.url} className={cn(LINK, 'underline underline-offset-4')}>{blogAuthor.name}</Link>
        </p>
      </div>
    </footer>
  );
}

/** The feed is not a page of the app, so the router must not open it. */
function FooterLink({ href, children }: { href: string; children: string }) {
  const className = cn(LINK, 'inline-block py-1.5');
  if (href.endsWith(blogFeedRoute)) return <a href={href} className={className}>{children}</a>;
  return <Link href={href} className={className}>{children}</Link>;
}
