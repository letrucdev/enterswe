import { existsSync } from 'node:fs';
import { events, expect, finish, list, readYaml } from '../../lib/check.mjs';

const WORKFLOWS = '.github/workflows';
const ACTION = '.github/actions/setup-cafe';
const SENDER = `${WORKFLOWS}/send-to-kitchen.yml`;
const stepsOf = (part) => list(part?.steps);
const localPath = (uses) => uses?.match(/^(?:\.|\$)\/(.+?)\/?$/)?.[1];
const runs = (step, command) => (step.run ?? '').split('\n').some((line) => line.trim() === command);

const actionFile = [`${ACTION}/action.yml`, `${ACTION}/action.yaml`].find(existsSync) ?? `${ACTION}/action.yml`;
const setup = readYaml(actionFile);
const sender = readYaml(SENDER);
const checks = readYaml(`${WORKFLOWS}/checks.yml`);
const oldNode = readYaml(`${WORKFLOWS}/old-node.yml`);
const hanoi = readYaml(`${WORKFLOWS}/menu-hanoi.yml`);
const hue = readYaml(`${WORKFLOWS}/menu-hue.yml`);
// Workflows of earlier lessons may be there too. They are not part of the exercise.
const everyWorkflow = [checks, oldNode, hanoi, hue, sender];

/** Replaces `${{ inputs.name }}` and `${{ secrets.name }}` by the values that the caller gives. */
const fill = (value, scope, values) => String(value ?? '').replace(/\$\{\{\s*(\w+)\.([\w-]+)\s*\}\}/g, (all, kind, name) => (kind === scope ? values[name] ?? '' : all));
const defaults = (inputs) => Object.fromEntries(Object.entries(inputs ?? {}).map(([name, input]) => [name, input?.default]));

/** The Node.js version that a job gets from the composite action, when the order of its steps works. */
function nodeVersion(job, command) {
  const steps = stepsOf(job);
  const [checkout, use, run] = [
    steps.findIndex((step) => step.uses?.startsWith('actions/checkout@')),
    steps.findIndex((step) => localPath(step.uses) === ACTION),
    steps.findIndex((step) => runs(step, command)),
  ];
  if (checkout < 0 || use < checkout || run < use) return undefined;
  const node = stepsOf(setup.runs).find((step) => step.uses?.startsWith('actions/setup-node@'));
  return fill(node.with['node-version'], 'inputs', { ...defaults(setup.inputs), ...steps[use].with });
}

/** The address and the token that the script receives, when a workflow calls the reusable one. */
function delivery(workflow) {
  const call = Object.values(workflow.jobs).find((job) => localPath(job.uses) === SENDER);
  const [jobName, job] = Object.entries(sender.jobs).find(([, one]) => stepsOf(one).some((step) => runs(step, 'node scripts/send-menu.js')));
  const step = stepsOf(job).find((one) => runs(one, 'node scripts/send-menu.js'));
  const env = { ...sender.env, ...job.env, ...step.env };
  const secrets = call.secrets === 'inherit' ? undefined : call.secrets ?? {};
  return {
    jobName,
    url: fill(env.KITCHEN_URL, 'inputs', { ...defaults(sender.on.workflow_call.inputs), ...call.with }),
    token: secrets ? fill(env.KITCHEN_TOKEN, 'secrets', secrets) : env.KITCHEN_TOKEN,
  };
}

const isSecret = (value, name) => new RegExp(`^\\$\\{\\{\\s*secrets\\.${name}\\s*\\}\\}$`).test(value);
const isOnlyReading = (permissions) => permissions && typeof permissions === 'object' && permissions.contents === 'read' && Object.values(permissions).every((level) => ['read', 'none'].includes(level)) && Object.keys(permissions).length === 1;
const permissionsStay = (workflow) => Object.values(workflow.jobs).every((job) => isOnlyReading(job.permissions ?? workflow.permissions));
const sameEvents = (workflow, ...names) => events(workflow).toSorted().join() === names.toSorted().join() && names.every((name) => !workflow.on[name]?.branches);

expect('setup-cafe is a composite action, and each of its run steps has a shell', () => setup.runs.using === 'composite' && stepsOf(setup.runs).every((step) => !step.run || step.shell));
expect('setup-cafe installs Node.js with the npm cache, then runs npm ci', () => {
  const steps = stepsOf(setup.runs);
  const node = steps.findIndex((step) => step.uses?.startsWith('actions/setup-node@') && step.with.cache === 'npm');
  return node >= 0 && steps.findIndex((step) => runs(step, 'npm ci')) > node;
});
expect('None of the five workflows installs Node.js or the libraries by itself', () => everyWorkflow.every((workflow) => Object.values(workflow.jobs).every((job) => stepsOf(job).every((step) => !step.uses?.startsWith('actions/setup-node@') && !runs(step, 'npm ci')))));
expect('checks.yml: npm run lint on Node.js 26, after the checkout and setup-cafe', () => Object.values(checks.jobs).some((job) => nodeVersion(job, 'npm run lint') === '26'));
expect('checks.yml: npm test on Node.js 26, after the checkout and setup-cafe', () => Object.values(checks.jobs).some((job) => nodeVersion(job, 'npm test') === '26'));
expect('checks.yml: still two jobs, so that they run at the same time', () => Object.keys(checks.jobs).length === 2 && Object.values(checks.jobs).every((job) => !job.needs));
expect('old-node.yml: npm test on Node.js 24, after the checkout and setup-cafe', () => Object.values(oldNode.jobs).some((job) => nodeVersion(job, 'npm test') === '24'));
expect('send-to-kitchen.yml can only be called by other workflows', () => events(sender).join() === 'workflow_call');
expect('Each input of send-to-kitchen.yml has a type', () => Object.values(sender.on.workflow_call.inputs).every((input) => ['string', 'number', 'boolean'].includes(input?.type)));
expect('The jobs that call it have no runs-on and no steps', () => [hanoi, hue].every((workflow) => Object.values(workflow.jobs).every((job) => job.uses && !job['runs-on'] && !job.steps)));
expect('send-to-kitchen.yml gets the code before it runs the script', () => {
  const steps = stepsOf(sender.jobs[delivery(hanoi).jobName]);
  const checkout = steps.findIndex((step) => step.uses?.startsWith('actions/checkout@'));
  return checkout >= 0 && checkout < steps.findIndex((step) => runs(step, 'node scripts/send-menu.js'));
});
expect('menu-hanoi.yml sends to https://hanoi.example with HANOI_TOKEN', () => delivery(hanoi).url === 'https://hanoi.example' && isSecret(delivery(hanoi).token, 'HANOI_TOKEN'));
expect('menu-hue.yml sends to https://hue.example with HUE_TOKEN', () => delivery(hue).url === 'https://hue.example' && isSecret(delivery(hue).token, 'HUE_TOKEN'));
expect('The events are the same as before', () => sameEvents(checks, 'push', 'pull_request') && sameEvents(oldNode, 'workflow_dispatch') && sameEvents(hanoi, 'push') && sameEvents(hue, 'workflow_dispatch'));
expect('The permissions are the same as before: only contents: read', () => [checks, oldNode, hanoi, hue].every(permissionsStay) && Object.values(sender.jobs).every((job) => [job.permissions ?? sender.permissions].every((one) => one === undefined || isOnlyReading(one))));
finish();
