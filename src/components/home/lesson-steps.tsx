import { Timeline, type TimelineEntry } from '@/components/aceternity/timeline';
import { getCurrentSite } from '@/lib/current-site';
import { docsRoute } from '@/lib/shared';
import { BookOpen, CodeXml, GitCompareArrows, Lightbulb, PencilLine, Workflow } from 'lucide-react';
import Link from 'next/link';

/** The same six parts as the table in `content/docs/(start)/how-to-learn.mdx`. */
const ICONS = [
  ['theory', <BookOpen key="theory" />],
  ['mechanism', <Workflow key="mechanism" />],
  ['code', <CodeXml key="code" />],
  ['exercise', <PencilLine key="exercise" />],
  ['hint', <Lightbulb key="hint" />],
  ['solution', <GitCompareArrows key="solution" />],
] as const;

export async function LessonSteps() {
  const { t: { home: { steps } }, href } = await getCurrentSite();
  const entries: TimelineEntry[] = ICONS.map(([step, icon]) => ({ ...steps[step], icon }));
  return (
    <section className="mt-24">
      <Timeline
        entries={entries}
        heading={
          <>
            <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{steps.heading}</h2>
            <p className="mt-3 text-pretty text-fd-muted-foreground">
              {steps.intro}
            </p>
            <Link href={href(`${docsRoute}/how-to-learn`)} className="mt-4 inline-block py-1 underline underline-offset-4">{steps.link}</Link>
          </>
        }
      />
    </section>
  );
}
