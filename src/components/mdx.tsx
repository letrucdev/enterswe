import { CodeWithSource } from '@/components/code-source';
import { Advanced, Exercise, Hint, LinkCell, LinkGrid, Solution } from '@/components/lesson';
import { Level, Levels } from '@/components/levels';
import { Roadmap } from '@/components/roadmap';
import { Skill, Skills } from '@/components/skills';
import { Uml } from '@/components/uml';
import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    pre: CodeWithSource,
    Advanced, Exercise, Hint, Solution, LinkGrid, LinkCell, Level, Levels, Roadmap, Skill, Skills, Uml,
    File, Files, Folder, Step, Steps, Tab, Tabs,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
