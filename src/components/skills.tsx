import catalog from '@/data/agent-skills.json';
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
export function Skills({ children }: { children: ReactNode }) {
  const introduced = Children.toArray(children).flatMap((child) =>
    isValidElement<Partial<SkillProps>>(child) && child.props.name ? [child.props.name] : [],
  );
  const missing = catalog.skills.filter(({ name }) => !introduced.includes(name)).map(({ name }) => name);
  if (missing.length > 0) throw new Error(`Skills without an introduction: ${missing.join(', ')}`);

  return (
    <>
      <div className="not-prose my-6 divide-y border">{children}</div>
      <p className="text-sm text-fd-muted-foreground">
        Đọc từ <Link href={`${catalog.repository}/tree/${catalog.commit}`}>commit {catalog.commit.slice(0, 7)}</Link>, ngày{' '}
        {catalog.updated.split('-').reverse().join('/')}.
      </p>
    </>
  );
}

export function Skill({ name, children }: SkillProps) {
  const skill = catalog.skills.find((candidate) => candidate.name === name);
  if (!skill) throw new Error(`Unknown skill: ${name}`);
  const facts = [
    skill.onRequest ? 'Chỉ chạy khi được gọi' : 'Agent tự gọi khi cần',
    `SKILL.md ${skill.lines} dòng`,
    skill.references > 0 && `${skill.references} file tham khảo`,
    skill.scripts > 0 && `${skill.scripts} script`,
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
