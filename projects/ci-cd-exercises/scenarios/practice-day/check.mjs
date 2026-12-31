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
  'github.token': TOKEN, 'secrets.GITHUB_TOKEN': TOKEN, 'github.event.repository.name': 'cafe',
};
const fill = (value) => String(value ?? '').replace(/\$\{\{\s*([\w.]+)\s*\}\}/g, (_, name) => CONTEXT[name] ?? '');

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

/** The images that the job pushes, and whether it built them from board.Dockerfile and logged in before. */
function runImageJob() {
  const box = mkdtempSync(join(tmpdir(), 'cafe-check-'));
  const log = join(box, 'log');
  const record = (...words) => writeFileSync(log, `${words.join(' ')}\n`, { flag: 'a' });
  writeFileSync(log, '');
  writeFileSync(join(box, 'docker'), '#!/usr/bin/env bash\nif [ "$1" = login ]; then cat > /dev/null; fi\necho "$*" >> "$FAKE_LOG"\n', { mode: 0o755 });
  writeFileSync(join(box, 'npm'), '#!/usr/bin/env bash\nexit 0\n', { mode: 0o755 });
  const shared = { ...workflow.env, ...image.env };
  try {
    for (const step of steps(image)) {
      const env = Object.fromEntries(Object.entries({ ...shared, ...step.env }).map(([key, value]) => [key, fill(value)]));
      if (step.uses?.startsWith('docker/login-action@') && step.with?.registry === 'ghcr.io' && fill(step.with.password) === TOKEN) record('login ghcr.io');
      if (step.uses?.startsWith('docker/build-push-action@') && String(step.with?.push) === 'true') {
        for (const tag of fill(step.with.tags).split(/[\s,]+/).filter(Boolean)) record('build --push --file', fill(step.with.file), '--tag', tag, '.');
      }
      if (!step.run) continue;
      // The bash of macOS is too old for ${NAME,,}, which writes a value in lower-case letters.
      const script = fill(step.run).replace(/\$\{(\w+),,\}/g, (_, name) => `$(printf %s "$${name}" | tr A-Z a-z)`);
      const { status } = spawnSync('bash', ['-e', '-c', script], {
        cwd: box, encoding: 'utf8', timeout: 20_000,
        env: { ...process.env, PATH: `${box}${delimiter}${process.env.PATH ?? process.env.Path}`, FAKE_LOG: log, GITHUB_SHA: SHA, GITHUB_REPOSITORY: 'binh/cafe', GITHUB_REPOSITORY_OWNER: 'binh', GITHUB_ACTOR: 'binh', GITHUB_OUTPUT: join(box, 'output'), GITHUB_ENV: join(box, 'env'), ...env },
      });
      if (status !== 0) break;
    }
    return readFileSync(log, 'utf8').split('\n').filter(Boolean);
  } finally {
    rmSync(box, { recursive: true, force: true });
  }
}

const calls = image ? runImageJob() : [];
const isWanted = (name) => new RegExp(`^ghcr\\.io/[a-z0-9-]+/cafe-board:${SHA}$`).test(name);
const words = (call) => call.split(/[\s=]+/);
const isBuild = (call) => /^(image |buildx )?build\b/.test(call);
const tagsOf = (call) => words(call).filter((_, index, all) => ['--tag', '-t'].includes(all[index - 1]));
const pushed = calls.flatMap((call) => (isBuild(call) ? (words(call).includes('--push') ? tagsOf(call) : []) : /^(image )?push\b/.test(call) ? [words(call).at(-1)] : []));
const firstPush = calls.findIndex((call) => /^(image )?push\b/.test(call) || (isBuild(call) && words(call).includes('--push')));
const login = calls.findIndex((call) => call.startsWith('login') && call.includes('ghcr.io'));

const isReading = (value) => ['read', 'none'].includes(value);
const permissions = (job) => job.permissions ?? workflow.permissions;
const mayWrite = (rights, allowed = []) => typeof rights === 'string' ? rights !== 'read-all' : Object.entries(rights ?? {}).some(([name, level]) => !isReading(level) && !allowed.includes(name));

expect('board.yml starts after a push to main, and not for a pull request', () =>
  events(workflow).every((event) => ['push', 'workflow_dispatch'].includes(event)) && list(workflow.on.push.branches).join() === 'main' && !workflow.on.push.paths && !workflow.on.push['paths-ignore']);
expect('A job gets the code, installs the libraries and runs the tests with Node.js 26', () => testJobs.length > 0);
expect('The job that pushes the image waits for the tests', () => waitsFor(imageName, testJobs) && !/always\(\)|failure\(\)|cancelled\(\)/.test(String(image.if ?? '')));
expect('That job gets the code, because docker build needs it', () => action(image, 'actions/checkout'));
expect('The image is built from board.Dockerfile', () => calls.some((call) => isBuild(call) && words(call).some((word, index, all) => ['--file', '-f'].includes(all[index - 1]) && /^(\.\/)?board\.Dockerfile$/.test(word))));
expect('The image ghcr.io/<you>/cafe-board, with the full commit id as its tag, is pushed after the login', () => pushed.some(isWanted) && login >= 0 && login < firstPush);
expect('Only the job that pushes may write packages, and no job may write anything else', () =>
  permissions(image).packages === 'write' && permissions(image).contents === 'read' && jobs.every(([name, job]) => !mayWrite(permissions(job), name === imageName ? ['packages'] : [])));
expect('Every action in the job that pushes is pinned to a full commit id', () => {
  const used = steps(image).map((step) => step.uses).filter((uses) => uses && !uses.startsWith('./'));
  return used.length > 0 && used.every((uses) => /@[0-9a-f]{40}$/.test(uses));
});
finish();
