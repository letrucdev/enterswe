import { CodeWithSource } from '@/components/code-source';
import { Advanced, Exercise, Hint, LinkCell, LinkGrid, Solution } from '@/components/lesson';
import { Level, Levels } from '@/components/levels';
import { Roadmap } from '@/components/roadmap';
import { Skill, Skills } from '@/components/skills';
import { Uml } from '@/components/uml';
import { resolveContentLink, type Site } from '@/lib/site';
import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { ComponentProps, FC } from 'react';

type Anchor = FC<ComponentProps<'a'>>;

/** `wrapAnchor` adds the relative links of a page. Links to a page of the site then open it in the right language. */
export function getMDXComponents(site: Site, wrapAnchor: (anchor: Anchor) => Anchor) {
  const DefaultAnchor = defaultMdxComponents.a;
  const SiteAnchor: Anchor = ({ href, ...props }) => <DefaultAnchor {...props} href={href && resolveContentLink(site, href)} />;

  return {
    ...defaultMdxComponents,
    pre: CodeWithSource,
    Advanced, Exercise, Hint, Solution, LinkGrid, LinkCell, Level, Levels, Roadmap, Skill, Skills, Uml,
    File, Files, Folder, Step, Steps, Tab, Tabs,
    a: wrapAnchor(SiteAnchor),
  };
}

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
