import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, finish, list, readYaml } from '../../lib/check.mjs';

const workflow = readYaml('.github/workflows/test.yml');
const jobs = Object.values(workflow.jobs ?? {});
const steps = jobs.flatMap((job) => list(job.steps));
const position = (test) => steps.findIndex(test);
const uses = (name) => position((step) => step.uses?.startsWith(`${name}@`));
const runs = (pattern) => position((step) => pattern.test(step.run ?? ''));

const isTriggeredBy = (event) => {
  if (typeof workflow.on !== 'object' || Array.isArray(workflow.on)) return list(workflow.on).includes(event);
  if (!(event in workflow.on)) return false;
  const filter = workflow.on[event] ?? {};
  const branches = list(filter.branches);
  return branches.length === 0 || branches.some((branch) => ['main', '*', '**'].includes(branch));
};

const checkout = uses('actions/checkout');
const node = uses('actions/setup-node');
const install = runs(/\bnpm (ci|clean-install)\b/);
const tests = runs(/\bnpm (test|t|run test)(\s|$)/);

expect('A push to main starts the workflow', () => isTriggeredBy('push'));
expect('A pull request starts the workflow', () => isTriggeredBy('pull_request'));
expect('The job has a machine: runs-on', () => jobs.length > 0 && jobs.every((job) => job['runs-on']));
expect('A step gets the code, before the libraries are installed', () => checkout !== -1 && checkout < install);
expect('A step installs Node.js 26, before the libraries are installed', () => node !== -1 && node < install && /^26\b/.test(String(steps[node].with['node-version'])));
expect('A step installs the libraries with npm ci', () => install !== -1);
expect('A later step runs the tests with npm test', () => tests !== -1 && install <= tests);
expect('The tests are not changed', () => readFileSync('test/bill.test.js', 'utf8').includes("bill('Milk coffee', 5), 130500"));
expect('All tests pass (npm test)', () => spawnSync(process.execPath, ['--test'], { env: { ...process.env, NODE_TEST_CONTEXT: undefined } }).status === 0);
finish();
