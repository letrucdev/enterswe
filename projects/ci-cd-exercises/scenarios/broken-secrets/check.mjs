import { readFileSync } from 'node:fs';
import { commands, events, expect, finish, list, readYaml } from '../../lib/check.mjs';

const CHECKOUT_7_0_1 = '3d3c42e5aac5ba805825da76410c181273ba90b1';
const path = '.github/workflows/send-menu.yml';
const workflow = readYaml(path);
const text = readFileSync(path, 'utf8');
const jobs = Object.values(workflow.jobs ?? {});
const sender = jobs.find((job) => /scripts\/send-menu\.js/.test(commands(job)));
const env = { ...workflow.env, ...sender?.env, ...list(sender?.steps).find((step) => /send-menu\.js/.test(step.run ?? ''))?.env };
const isOnlyReading = (permissions) => typeof permissions === 'object' && permissions.contents === 'read' && Object.entries(permissions).every(([name, level]) => name === 'contents' || level === 'none');

expect('A push to main starts the workflow', () => events(workflow).includes('push') && [undefined, 'main'].includes(list(workflow.on.push?.branches)[0]));
expect('A job runs scripts/send-menu.js', () => sender);
expect('KITCHEN_TOKEN comes from the secret', () => /^\$\{\{\s*secrets\.KITCHEN_TOKEN\s*\}\}$/.test(env.KITCHEN_TOKEN));
expect('KITCHEN_URL comes from the variable', () => /^\$\{\{\s*vars\.KITCHEN_URL\s*\}\}$/.test(env.KITCHEN_URL));
expect('The old token is nowhere in the file, also not in a comment', () => !text.includes('4711'));
expect('The job uses the environment kitchen', () => (sender.environment.name ?? sender.environment) === 'kitchen');
expect('The permissions are only contents: read', () => jobs.every((job) => isOnlyReading(job.permissions ?? workflow.permissions)));
expect('actions/checkout is pinned to the commit SHA of v7.0.1', () => {
  const versions = jobs.flatMap((job) => list(job.steps)).map((step) => step.uses ?? '').filter((uses) => uses.startsWith('actions/checkout@'));
  return versions.length > 0 && versions.every((uses) => uses === `actions/checkout@${CHECKOUT_7_0_1}`);
});
finish();
