import catalog from '@/data/agent-skills.json';
import { getCurrentSite } from '@/lib/current-site';
import { formatDate } from '@/lib/dates';
import Link from 'fumadocs-core/link';
import { Children, isValidElement, type ReactNode } from 'react';

interface SkillProps {
  name: string;
  children: ReactNode;
}

function getSkillUrl(name: string) {
  return `${catalog.repository}/blob/${catalog.commit}/skills/${name}/SKILL.md`;
}

/** The names come from the repository, the introductions from the page. The build fails when they do not match. */
export async function Skills({ children }: { children: ReactNode }) {
  const { lang, t } = await getCurrentSite();
  const introduced = Children.toArray(children).flatMap((child) =>
    isValidElement<Partial<SkillProps>>(child) && child.props.name ? [child.props.name] : [],
  );
  const missing = catalog.skills.filter(({ name }) => !introduced.includes(name)).map(({ name }) => name);
  if (missing.length > 0) throw new Error(`Skills without an introduction: ${missing.join(', ')}`);

  return (
    <>
      <div className="not-prose my-6 divide-y border">{children}</div>
      <p className="text-sm text-fd-muted-foreground">
        {t.skills.readFrom} <Link href={`${catalog.repository}/tree/${catalog.commit}`}>commit {catalog.commit.slice(0, 7)}</Link>
        {t.skills.readOn(formatDate(lang, new Date(catalog.updated)))}
      </p>
    </>
  );
}

export async function Skill({ name, children }: SkillProps) {
  const texts = (await getCurrentSite()).t.skills;
  const skill = catalog.skills.find((candidate) => candidate.name === name);
  if (!skill) throw new Error(`Unknown skill: ${name}`);
  const facts = [
    skill.onRequest ? texts.onRequest : texts.automatic,
    texts.lines(skill.lines),
    skill.references > 0 && texts.references(skill.references),
    skill.scripts > 0 && texts.scripts(skill.scripts),
  ].filter(Boolean);

  return (
    <section id={name} className="scroll-mt-20 p-5">
      <h3 className="font-mono font-medium">
        <Link href={getSkillUrl(name)} className="underline underline-offset-4">{name}</Link>
      </h3>
      <div className="mt-2 text-pretty">{children}</div>
      <p className="mt-2 text-sm text-fd-muted-foreground">{facts.join(' · ')}</p>
    </section>
  );
}
