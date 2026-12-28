import { Mountain, Sprout, TreeDeciduous, Trees, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

const ICONS = { Fresher: Sprout, Junior: TreeDeciduous, Middle: Trees, Senior: Mountain } satisfies Record<string, LucideIcon>;

const LINK = 'flex min-h-11 items-center border px-4 text-sm font-medium transition-colors hover:bg-fd-accent';

export function Levels({ children }: { children: ReactNode }) {
  return <div className="not-prose my-6 divide-y border">{children}</div>;
}

interface LevelProps {
  name: keyof typeof ICONS;
  href: string;
  lessons: number;
  topics: string;
  project: string;
  children: ReactNode;
}

/** The facts stay in the MDX page, so search and Ask AI read them too. */
export function Level({ name, href, lessons, topics, project, children }: LevelProps) {
  const Icon = ICONS[name];
  return (
    <section className="grid gap-x-6 gap-y-4 p-5 md:grid-cols-[9rem_1fr] md:p-6">
      <h3 className="flex items-center gap-2.5 self-start text-xl font-semibold">
        <Icon className="size-5 shrink-0" aria-hidden />
        {name}
      </h3>
      <div className="min-w-0">
        <div className="text-pretty">{children}</div>
        <p className="mt-2 text-sm text-fd-muted-foreground">{topics}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={href} className={LINK}>{lessons} bài học</Link>
          <Link href={`${href}/project`} className={LINK}>Dự án {project}</Link>
        </div>
      </div>
    </section>
  );
}
