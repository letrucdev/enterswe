import { parseCodeSource } from '@/lib/code-source';
import { getCurrentSite } from '@/lib/current-site';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import { ArrowUpRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

/** The name stays whole and the folders give way, so a narrow screen still shows which file it is. */
async function getTitle(title: ReactNode) {
  const source = typeof title === 'string' ? parseCodeSource(title) : undefined;
  if (!source) return title;
  const { directory, fileName, url } = source;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      title={`${directory}${fileName}`}
      className="group flex min-w-0 items-center gap-2 hover:text-fd-foreground"
    >
      <span className="shrink-0 font-medium text-fd-foreground">{fileName}</span>
      <span className="truncate font-mono text-xs">{directory}</span>
      <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">{(await getCurrentSite()).t.lesson.openOnGithub}</span>
    </a>
  );
}

export async function CodeWithSource({ ref: _ref, title, children, ...props }: ComponentProps<'pre'>) {
  return (
    <CodeBlock {...props} title={await getTitle(title)}>
      <Pre>{children}</Pre>
    </CodeBlock>
  );
}
