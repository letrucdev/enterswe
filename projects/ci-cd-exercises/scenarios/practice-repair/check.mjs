import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { action, commands, events, expect, finish, list, readYaml } from '../../lib/check.mjs';

const steps = (job) => list(job?.steps);

// 1. A file exists only on the machine of its job.
const pack = readYaml('.github/workflows/pack.yml');
const looker = Object.values(pack.jobs ?? {}).find((job) => /\btar\b.*\.tgz/.test(commands(job)));
const makesPackage = (job) => action(job, 'actions/checkout') && /npm pack/.test(commands(job));
const getsPackage = () => {
  const index = (pattern) => steps(looker).findIndex((step) => pattern.test(step.run ?? step.uses ?? ''));
  const look = index(/\btar\b/);
  if (makesPackage(looker)) return /npm pack[\s\S]*\btar\b/.test(commands(looker));
  const download = steps(looker)[index(/^actions\/download-artifact@/)];
  const producer = list(looker.needs).map((name) => pack.jobs[name]).find(makesPackage);
  const upload = steps(producer).findIndex((step) => step.uses?.startsWith('actions/upload-artifact@'));
  const name = steps(producer)[upload]?.with?.name ?? 'artifact';
  // Without a name, the action downloads all artifacts of the run. A single one arrives in the working folder too.
  const isFound = download && (download.with?.name ? download.with.name === name : !commands(looker).includes(`${name}/`));
  return isFound && index(/^actions\/download-artifact@/) < look && upload > steps(producer).findIndex((step) => /npm pack/.test(step.run ?? '')) &&
    /\.tgz|\*|^\.\/?$/.test(steps(producer)[upload].with?.path);
};
expect('1. The job that lists the files of the package has the package on its own machine', () => events(pack).includes('push') && getsPackage());

// 2. A required check must always arrive.
const menuCheck = readYaml('.github/workflows/menu-check.yml');
expect('2. The check menu-check arrives in every pull request, whatever it changes', () => {
  const { paths, 'paths-ignore': ignored, branches, types } = menuCheck.on?.pull_request ?? {};
  const [, job] = Object.entries(menuCheck.jobs).find(([key, { name = key }]) => name === 'menu-check');
  return events(menuCheck).includes('pull_request') && (!paths || list(paths).join() === '**') && !ignored && (!branches || list(branches).some((branch) => ['main', '**'].includes(branch))) &&
    (!types || ['opened', 'synchronize'].every((type) => list(types).includes(type))) && !job.if && action(job, 'actions/checkout') && /node --test|npm (run )?test/.test(commands(job));
});

// 3. Runs the commands with an invented token and looks for two letters of it in the output, in any order of writing.
const kitchen = readYaml('.github/workflows/kitchen-check.yml');
const TOKEN = 'QxZjWkVqXzJwKvYq';
const SECRET = /^\$\{\{\s*secrets\.KITCHEN_TOKEN\s*\}\}$/;
const sender = Object.values(kitchen.jobs ?? {}).find((job) => /send-menu\.js/.test(commands(job)));
const senderStep = steps(sender).find((step) => /send-menu\.js/.test(step.run ?? ''));
const output = Object.values(kitchen.jobs ?? {}).flatMap((job) => steps(job).filter((step) => step.run).map((step) => {
  const env = Object.entries({ ...kitchen.env, ...job.env, ...step.env }).map(([key, value]) => [key, String(value).replace(/\$\{\{\s*secrets\.KITCHEN_TOKEN\s*\}\}/g, TOKEN)]);
  const script = step.run.replace(/\$\{\{\s*secrets\.KITCHEN_TOKEN\s*\}\}/g, TOKEN);
  const { status, stdout, stderr } = spawnSync('bash', ['-e', '-c', script], { encoding: 'utf8', timeout: 20_000, env: { ...process.env, ...Object.fromEntries(env) } });
  // This machine may lack a command of GitHub's machine. Nobody knows what such a step prints, so it counts as shown.
  return status === 127 ? `${stdout}${TOKEN}` : `${stdout}${stderr}`;
})).join('\n');
const encodings = ['base64', 'hex'].map((name) => Buffer.from(TOKEN).toString(name));
const written = output.replace(/[^A-Za-z0-9]/g, '');
const pieces = (text, length) => Array.from({ length: text.length - length + 1 }, (_, index) => text.slice(index, index + length));
const isShown = [...pieces(TOKEN, 2), ...pieces([...TOKEN].reverse().join(''), 2), ...encodings.flatMap((text) => pieces(text, 6))].some((piece) => written.includes(piece));
expect('3. scripts/send-menu.js still gets the token from the secret', () => SECRET.test({ ...kitchen.env, ...sender.env, ...senderStep.env }.KITCHEN_TOKEN) && output.includes('Menu sent to'));
expect('3. The job still uses the environment kitchen, where the secret is', () => (sender.environment.name ?? sender.environment) === 'kitchen');
expect('3. The log shows no part of the token, in any form', () => sender && !isShown);

// 4 and 5. The reader of GitLab files looks for .gitlab-ci.yml in the current folder.
const root = process.cwd();
const reader = pathToFileURL(resolve(import.meta.dirname, '../gitlab-release/pipeline.mjs')).href;
async function readGitlab(name) {
  process.chdir(resolve(root, 'team', name));
  const { pipeline, job, commands: scripts, run } = await import(`${reader}?${name}`);
  const push = (branch) => run({ CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: branch, CI_COMMIT_REF_NAME: branch });
  const stages = pipeline.stages ?? ['build', 'test', 'deploy'];
  const stage = (one) => stages.indexOf(job(one).stage ?? 'test');
  const jobs = push('main');
  /** The jobs that must be green before this one starts, on main. Without needs: all jobs of the earlier stages. */
  const before = (one) => {
    const { needs } = job(one);
    const direct = needs ? list(needs).map((need) => need.job ?? need) : Object.keys(jobs).filter((other) => stage(other) < stage(one));
    return [...new Set(direct.flatMap((other) => [other, ...(needs ? before(other) : [])]))];
  };
  const waits = (one, other) => before(one).includes(other) && jobs[other] === 'on_success' && !job(other).allow_failure && before(one).every((name) => name in jobs) && ['on_success', 'manual'].includes(jobs[one]);
  return { jobs, waits, script: (one) => scripts(job(one)), branch: push('add-tea'), request: run({ CI_PIPELINE_SOURCE: 'merge_request_event', CI_MERGE_REQUEST_IID: '1', CI_COMMIT_REF_NAME: 'add-tea' }) };
}
const packaging = await readGitlab('package');
const release = await readGitlab('release');
expect('4. On main, package waits for a green lint, and lint is in the same pipeline', () =>
  packaging.waits('package', 'lint') && /npm run lint/.test(packaging.script('lint')) && /npm pack/.test(packaging.script('package')));
expect('4. Other branches make no package, and merge requests still get lint', () =>
  !('package' in packaging.branch) && !('package' in packaging.request) && [packaging.request, packaging.branch].some((jobs) => 'lint' in jobs));
expect('5. On main, publish waits for lint and for test', () =>
  release.waits('publish', 'lint') && release.waits('publish', 'test') && /npm publish/.test(release.script('publish')) && /npm (run )?test/.test(release.script('test')) && /npm run lint/.test(release.script('lint')));
expect('5. Other branches publish nothing', () => !('publish' in release.branch) && !('publish' in release.request));
finish();
