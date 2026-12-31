import { commands, events, expect, finish, list, readYaml } from '../../lib/check.mjs';

const workflow = readYaml('.github/workflows/title.yml');
const jobs = Object.values(workflow.jobs ?? {});
const script = jobs.map(commands).join('\n');
const environments = [workflow, ...jobs, ...jobs.flatMap((job) => list(job.steps))].map((part) => part.env ?? {});
const names = environments.flatMap((env) => Object.keys(env).filter((name) => /^\$\{\{\s*github\.event\.pull_request\.title\s*\}\}$/.test(env[name])));

expect('The workflow still runs for a pull request', () => events(workflow).includes('pull_request'));
expect('No run command contains ${{ }}', () => script !== '' && !script.includes('${{'));
expect('A variable under env has the title', () => names.length > 0);
expect('The command measures the variable, for example ${#TITLE}', () => names.some((name) => new RegExp(`\\$\\{?#?${name}\\b`).test(script)));
finish();
