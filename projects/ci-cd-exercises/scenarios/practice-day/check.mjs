// Runs the commands of the job that pushes the image, with a replacement for docker that only writes down what it was asked.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, delimiter, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { action, commands, events, expect, finish, list, readYaml } from '../../lib/check.mjs';

const SHA = '0123456789abcdef0123456789abcdef01234567';
const TOKEN = 'invented-token';
const CONTEXT = {
  'github.sha': SHA, 'github.repository': 'binh/cafe', 'github.repository_owner': 'binh', 'github.actor': 'binh',
  'github.token': TOKEN, 'secrets.GITHUB_TOKEN': TOKEN, 'github.event.repository.name': 'cafe', 'github.workspace': '.',
};
const fill = (value) => String(value ?? '').replace(/\$\{\{\s*([\w.-]+)\s*\}\}/g, (_, name) => CONTEXT[name] ?? '');

/** Windows and macOS find Bill.js when the file is bill.js. Linux does not, so compare with the real names. */
const existsExactly = (path) => existsSync(dirname(path)) && readdirSync(dirname(path)).includes(basename(path));
const wrongImports = ['src', 'test'].flatMap((folder) => readdirSync(folder).filter((name) => name.endsWith('.js')).flatMap((name) =>
  [...readFileSync(join(folder, name), 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)].map(([, path]) => resolve(folder, path)).filter((path) => !existsExactly(path))));

expect('Every import has the name of the file, letter by letter', () => existsSync('src/board.js') && existsSync('test/board.test.js') && wrongImports.length === 0);
const { page } = await import(pathToFileURL(resolve('src/board.js')).href).catch(() => ({}));
const { menu } = await import(pathToFileURL(resolve('src/bill.js')).href).catch(() => ({}));
expect('The board still shows every drink with its price', () => Object.entries(menu).every(([drink, price]) => page().includes(`${drink}: ${price} VND`)));

const workflow = readYaml('.github/workflows/board.yml');
const jobs = Object.entries(workflow.jobs ?? {});
const steps = (job) => list(job?.steps);
const pushes = (job) => /docker\s+(image\s+)?push|--push/.test(commands(job)) || action(job, 'docker/build-push-action');
const [imageName, image] = jobs.find(([, job]) => pushes(job)) ?? [];
const waitsFor = (name, wanted, seen = []) =>
  list(workflow.jobs[name]?.needs).some((other) => wanted.includes(other) || (!seen.includes(other) && waitsFor(other, wanted, [...seen, other])));
const setup = './.github/actions/setup-cafe';
const usesSetup = (job) => steps(job).some((step) => step.uses === setup) && existsSync(`${setup}/action.yml`);
const isNode26 = (job) => {
  if (usesSetup(job)) return true;
  const version = String(action(job, 'actions/setup-node')?.with?.['node-version'] ?? '');
  return /^26(\.|$)/.test(version) || (version.includes('matrix.') && JSON.stringify(job.strategy?.matrix ?? {}).includes('26'));
};
const tests = (job) => /npm (run )?(test|t)\b|node --test/.test(commands(job));
const testJobs = jobs.filter(([, job]) => tests(job) && action(job, 'actions/checkout') && isNode26(job) && (usesSetup(job) || /npm ci[\s\S]*(npm (run )?(test|t)\b|node --test)/.test(commands(job))) && !job['continue-on-error'])
  .map(([name]) => name);

/** Runs the steps of the job and returns what they did, in order: "checkout", "login ok" and the calls of docker. */
function runImageJob() {
  const box = mkdtempSync(join(tmpdir(), 'cafe-check-'));
  const [log, output, envFile] = ['log', 'output', 'env'].map((name) => join(box, name));
  const record = (...words) => writeFileSync(log, `${words.join(' ')}\n`, { flag: 'a' });
  writeFileSync(log, '');
  writeFileSync(join(box, 'docker'), `#!/usr/bin/env bash
if [ "$1" != login ]; then echo "$*" >> "$FAKE_LOG"; exit 0; fi
case "$*" in *--password-stdin*) password="$(cat)" ;; *) password="$*" ;; esac
case "$* $password" in *ghcr.io*${TOKEN}*) echo "login ok" >> "$FAKE_LOG" ;; esac
`, { mode: 0o755 });
  writeFileSync(join(box, 'npm'), '#!/usr/bin/env bash\nexit 0\n', { mode: 0o755 });
  /** The lines NAME=value that a step wrote into $GITHUB_OUTPUT or $GITHUB_ENV. */
  const takeValues = (file) => {
    const values = existsSync(file) ? [...readFileSync(file, 'utf8').matchAll(/^([\w-]+)=(.*)$/gm)].map(([, key, value]) => [key, value]) : [];
    rmSync(file, { force: true });
    return values;
  };
  const shared = { ...workflow.env, ...image.env };
  try {
    for (const step of steps(image)) {
      const env = {};
      for (const [key, value] of Object.entries({ ...shared, ...step.env })) CONTEXT[`env.${key}`] = env[key] = fill(value);
      if (step.uses?.startsWith('actions/checkout@')) record('checkout');
      if (step.uses?.startsWith('docker/login-action@') && step.with?.registry === 'ghcr.io' && fill(step.with.password) === TOKEN) record('login ok');
      if (step.uses?.startsWith('docker/build-push-action@') && String(step.with?.push) === 'true') {
        for (const tag of fill(step.with.tags).split(/[\s,]+/).filter(Boolean)) record('build --push --file', fill(step.with.file), '--tag', tag, '.');
      }
      if (!step.run) continue;
      // The bash of macOS is too old for ${NAME,,}, which writes a value in lower-case letters.
      const script = fill(step.run).replace(/\$\{(\w+),,\}/g, (_, name) => `$(printf %s "$${name}" | tr A-Z a-z)`);
      const { status } = spawnSync('bash', ['-e', '-c', script], {
        cwd: box, encoding: 'utf8', timeout: 20_000,
        env: { ...process.env, PATH: `${box}${delimiter}${process.env.PATH ?? process.env.Path}`, FAKE_LOG: log, GITHUB_SHA: SHA, GITHUB_REPOSITORY: 'binh/cafe', GITHUB_REPOSITORY_OWNER: 'binh', GITHUB_ACTOR: 'binh', GITHUB_WORKSPACE: '.', GITHUB_OUTPUT: output, GITHUB_ENV: envFile, ...env },
      });
      if (status !== 0) break;
      for (const [key, value] of takeValues(output)) CONTEXT[`steps.${step.id}.outputs.${key}`] = value;
      Object.assign(shared, Object.fromEntries(takeValues(envFile)));
    }
    return readFileSync(log, 'utf8').split('\n').filter(Boolean).map((call) => call.split(/[\s=]+/));
  } finally {
    rmSync(box, { recursive: true, force: true });
  }
}

const calls = image ? runImageJob() : [];
const valuesOf = (call, ...options) => call.filter((_, index) => options.includes(call[index - 1]));
const isWanted = (name) => new RegExp(`^ghcr\\.io/[a-z0-9-]+/cafe-board:${SHA}$`).test(name);
/** The images that exist on the machine, and whether each one was built from board.Dockerfile and the code. */
const built = new Map();
const pushed = [];
let hasCode = false;
let isLoggedIn = false;
for (const call of calls) {
  const [command, ...rest] = ['image', 'buildx'].includes(call[0]) ? call.slice(1) : call;
  if (command === 'checkout') hasCode = true;
  if (command === 'login') isLoggedIn = true;
  if (command === 'tag') built.set(rest[1], built.get(rest[0]));
  if (command === 'build') {
    const isBoard = valuesOf(call, '--file', '-f').some((file) => /^(\.\/)?board\.Dockerfile$/.test(file)) && rest.some((word) => ['.', './'].includes(word));
    for (const tag of valuesOf(call, '--tag', '-t')) built.set(tag, isBoard && hasCode);
  }
  const names = command === 'push' ? rest.slice(-1) : command === 'build' && call.includes('--push') ? valuesOf(call, '--tag', '-t') : [];
  pushed.push(...names.map((name) => ({ name, isLoggedIn, isBoard: built.get(name) })));
}
const release = pushed.find(({ name }) => isWanted(name));

const isReading = (value) => ['read', 'none'].includes(value);
const permissions = (job) => job.permissions ?? workflow.permissions;
const mayWrite = (rights, allowed = []) => typeof rights === 'string' ? rights !== 'read-all' : Object.entries(rights ?? {}).some(([name, level]) => !isReading(level) && !allowed.includes(name));

expect('board.yml starts after a push to main, and not for a pull request', () =>
  events(workflow).every((event) => ['push', 'workflow_dispatch'].includes(event)) && list(workflow.on.push.branches).join() === 'main' && !workflow.on.push.paths && !workflow.on.push['paths-ignore']);
expect('A job gets the code, installs the libraries and runs the tests with Node.js 26', () => testJobs.length > 0);
expect('The job that pushes the image waits for the tests', () => waitsFor(imageName, testJobs) && !/always\(\)|failure\(\)|cancelled\(\)/.test(String(image.if ?? '')));
expect('That job gets the code before docker build', () => {
  const isBuild = ([first, second]) => first === 'build' || (['image', 'buildx'].includes(first) && second === 'build');
  const checkout = calls.findIndex(([first]) => first === 'checkout');
  return checkout >= 0 && checkout < calls.findIndex(isBuild);
});
expect('The pushed image is the one built from board.Dockerfile, with the files of this folder (the point at the end)', () => (release ?? pushed[0]).isBoard);
expect('The name of the pushed image is ghcr.io/<you>/cafe-board, and its tag is the full commit id', () => release);
expect('The job logs in to ghcr.io with the GITHUB_TOKEN before it pushes', () => pushed.length > 0 && pushed.every((one) => one.isLoggedIn));
expect('Only the job that pushes may write packages, and no job may write anything else', () =>
  permissions(image).packages === 'write' && jobs.every(([name, job]) => !mayWrite(permissions(job), name === imageName ? ['packages'] : [])));
expect('The job that pushes may read the code (contents: read)', () => permissions(image).contents === 'read');
expect('board.yml deploys nothing to a server', () => jobs.length > 0 && jobs.every(([, job]) => !job.uses && !/\bssh\b|deploy\.sh/.test(commands(job))));
expect('Every action in the job that pushes is pinned to a full commit id', () => {
  const used = steps(image).map((step) => step.uses).filter((uses) => uses && !uses.startsWith('./'));
  return used.length > 0 && used.every((uses) => /@[0-9a-f]{40}$/.test(uses));
});
finish();
