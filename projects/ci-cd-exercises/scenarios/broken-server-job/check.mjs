// Reads the workflow, and runs its commands twice in a folder of its own, as one server would.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { action, commands, events, expect, finish, list, readYaml } from '../../lib/check.mjs';

const RUNNER_LABELS = ['self-hosted', 'linux', 'x64', 'cafe'];
const MAX_MINUTES = 10;
const TIMEOUT_MS = 30_000;

const workflow = readYaml('.github/workflows/price-list.yml');
const jobs = Object.values(workflow.jobs ?? {});
const job = jobs.find((one) => commands(one).includes('price-list.js'));
const labels = list(job?.['runs-on']?.labels ?? job?.['runs-on']).map((label) => String(label).toLowerCase());
const text = commands(job);

/** Runs all commands of the job in a new copy of the repository, as actions/checkout makes it. The home folder is the same in each run. */
function runTwice() {
  const box = mkdtempSync(join(tmpdir(), 'cafe-check-'));
  const [bin, home] = ['bin', 'home'].map((name) => join(box, name));
  for (const folder of [bin, home]) mkdirSync(folder);
  writeFileSync(join(bin, 'sudo'), '#!/usr/bin/env bash\necho "sudo: a password is required" >&2\nexit 1\n', { mode: 0o755 });
  writeFileSync(join(bin, 'npm'), '#!/usr/bin/env bash\nexit 0\n', { mode: 0o755 });
  const run = (number) => {
    const folder = join(box, `run-${number}`);
    const temp = join(box, `temp-${number}`);
    mkdirSync(folder);
    mkdirSync(temp);
    for (const name of ['src', 'scripts', 'package.json']) cpSync(name, join(folder, name), { recursive: true });
    const bashPath = temp.replaceAll('\\', '/');
    writeFileSync(join(temp, 'job.sh'), text.replaceAll(/\$\{\{\s*runner\.temp\s*\}\}/g, bashPath));
    const path = `${bin}${delimiter}${process.env.PATH ?? process.env.Path}`;
    const env = { ...process.env, PATH: path, HOME: home.replaceAll('\\', '/'), RUNNER_TEMP: bashPath, GITHUB_WORKSPACE: folder.replaceAll('\\', '/') };
    return spawnSync('bash', ['-e', join(temp, 'job.sh').replaceAll('\\', '/')], { cwd: folder, env, timeout: TIMEOUT_MS, encoding: 'utf8' });
  };
  const results = [run(1), run(2)];
  const left = readdirSync(home);
  rmSync(box, { recursive: true, force: true });
  return { results, left };
}
const { results, left } = job ? runTwice() : { results: [], left: [] };
const showsEachDrinkOnce = ({ stdout }) => stdout.split('Milk coffee: 29000 VND').length === 2;

expect('Every push starts the workflow', () => events(workflow).includes('push'));
expect('The job asks only for labels that your runner has, and for cafe', () => labels.includes('cafe') && labels.every((label) => RUNNER_LABELS.includes(label)));
expect('Node.js 26 comes from actions/setup-node', () => /^26(\.|$)/.test(String(action(job, 'actions/setup-node').with['node-version'])));
expect('No command needs sudo', () => job && !/\bsudo\b/.test(text));
expect('Two runs on the same server: both work, and the log shows each drink once', () => results.length === 2 && results.every((result) => result.status === 0 && showsEachDrinkOnce(result)));
expect('No file stays in the home folder or in /tmp', () => results.some((result) => result.status === 0) && left.length === 0 && !/\/tmp\//.test(text));
expect('The job stops after 10 minutes at the latest', () => job['timeout-minutes'] > 0 && job['timeout-minutes'] <= MAX_MINUTES);
finish();
