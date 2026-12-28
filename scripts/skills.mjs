// Reads the skills of the agent-skills repository into src/data/agent-skills.json, for the catalog of the Agent Skills track.
// Run it by hand (pnpm skills) after that repository changes, so a build never depends on it.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPOSITORY = 'https://github.com/letrucdev/agent-skills';
const OUTPUT_FILE = 'src/data/agent-skills.json';

const clone = mkdtempSync(join(tmpdir(), 'agent-skills-'));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function readSkill(folder) {
  const root = join(clone, 'skills', folder);
  const text = readFileSync(join(root, 'SKILL.md'), 'utf8').replaceAll('\r\n', '\n');
  const frontmatter = /^---\n(.*?)\n---\n/s.exec(text)?.[1] ?? '';
  if (!frontmatter.split('\n').includes(`name: ${folder}`)) throw new Error(`${folder}: the name must match the folder`);
  const count = (name) => (existsSync(join(root, name)) ? readdirSync(join(root, name)).length : 0);
  return {
    name: folder,
    onRequest: /^disable-model-invocation: true$/m.test(frontmatter),
    lines: text.trimEnd().split('\n').length,
    references: count('references'),
    scripts: count('scripts'),
  };
}

try {
  git('clone', '--quiet', '--depth', '1', REPOSITORY, clone);
  const catalog = {
    repository: REPOSITORY,
    commit: git('-C', clone, 'rev-parse', 'HEAD'),
    updated: git('-C', clone, 'log', '-1', '--format=%cs'),
    skills: readdirSync(join(clone, 'skills')).sort().map(readSkill),
  };
  writeFileSync(OUTPUT_FILE, `${JSON.stringify(catalog, null, 2)}\n`);
  console.log(`${catalog.skills.length} skills at ${catalog.commit.slice(0, 7)}`);
} finally {
  rmSync(clone, { recursive: true, force: true });
}
