// Runs deploy.sh and the step "Deploy" with replacements for docker, curl, ssh and sleep, so nothing on this machine changes.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { expect, finish, list, readYaml } from '../../lib/check.mjs';

const SCRIPT = 'deploy/deploy.sh';
const WORKFLOW = '.github/workflows/deploy-version.yml';
const TIMEOUT_MS = 40_000;
const box = mkdtempSync(join(tmpdir(), 'cafe-check-'));

const FAKES = {
  // The file "container" holds the image that runs. An image "broken" stops at once, "error" answers with status 500.
  docker: `
state="$FAKE_STATE/container"
case "$1" in
  image|pull|login|logs|tag) exit 0 ;;
  stop) if [ -f "$state" ]; then exit 0; else exit 1; fi ;;
  rm) if [ -f "$state" ]; then rm "$state"; else exit 1; fi ;;
  run) if [ -f "$state" ]; then echo "The name cafe is already in use" >&2; exit 125; fi
    for last; do :; done; echo "$last" > "$state"; echo 0 > "$FAKE_STATE/calls"; echo 1a2b3c ;;
  inspect) [ -f "$state" ] || exit 1
    case "$*" in *Running*|*Status*) if grep -q broken "$state"; then echo false; else echo true; fi ;; *) cat "$state" ;; esac ;;
  ps) if [ -f "$state" ]; then cat "$state"; fi ;;
  exec) shift 2; exec "$@" ;;
esac`,
  curl: `
state="$FAKE_STATE/container"
image="$(cat "$state" 2>/dev/null || echo none)"
calls="$(($(cat "$FAKE_STATE/calls" 2>/dev/null || echo 0) + 1))"; echo "$calls" > "$FAKE_STATE/calls"
case "$*" in *--retry-all-errors*|*--retry-connrefused*) calls=10 ;; esac
code=200
case "$image" in *broken*|none) code=000 ;; *error*) code=500 ;; *slow*) if [ "$calls" -lt 4 ]; then code=000; fi ;; esac
fail=no; write=no
for arg; do
  case "$arg" in
    --fail|--fail-with-body) fail=yes ;; --write-out*) write=yes ;; --*) ;;
    -*) case "$arg" in *f*) fail=yes ;; esac; case "$arg" in *w*) write=yes ;; esac ;;
  esac
done
if [ "$write" = yes ]; then echo "$code"; elif [ "$code" = 200 ]; then echo '{"status":"ok"}'; fi
if [ "$code" = 000 ]; then exit 7; fi
if [ "$code" = 500 ] && [ "$fail" = yes ]; then exit 22; fi
exit 0`,
  wget: 'curl --fail "$@"',
  sleep: 'exit 0',
  ssh: 'cat > /dev/null; exit "$FAKE_SSH_EXIT"',
};
for (const [name, code] of Object.entries(FAKES)) writeFileSync(join(box, name), `#!/usr/bin/env bash\n${code.trim()}\n`, { mode: 0o755 });

const env = { ...process.env, PATH: `${box}${delimiter}${process.env.PATH ?? process.env.Path}` };
const bash = (args, extra) => spawnSync('bash', args, { env: { ...env, ...extra }, timeout: TIMEOUT_MS, encoding: 'utf8' });

/** Deploys an image and returns the exit code and the image that runs afterwards. */
function deploy(image, before) {
  const state = mkdtempSync(join(box, 'state-'));
  if (before) writeFileSync(join(state, 'container'), `${before}\n`);
  const result = bash([SCRIPT, image], { FAKE_STATE: state });
  const container = join(state, 'container');
  return { ok: result.status === 0, running: existsSync(container) ? readFileSync(container, 'utf8').trim() : undefined };
}

const workflow = readYaml(WORKFLOW);
const job = Object.values(workflow.jobs ?? {}).find((one) => list(one.steps).some((step) => step.run?.includes('deploy.sh')));
const step = list(job?.steps).find((one) => one.run?.includes('deploy.sh'));

/** Runs the step as GitHub does: "bash -e", and also with pipefail when the file says "shell: bash". */
function runStep(sshExit) {
  const shell = step.shell ?? job.defaults?.run?.shell ?? workflow.defaults?.run?.shell;
  const file = join(box, 'step.sh');
  writeFileSync(file, step.run);
  const options = shell === 'bash' ? ['--noprofile', '--norc', '-eo', 'pipefail'] : ['-e'];
  // The step may write a log file, so it runs in a folder of its own.
  const folder = join(box, 'work');
  mkdirSync(join(folder, 'deploy'), { recursive: true });
  writeFileSync(join(folder, SCRIPT), 'exit 0\n');
  return spawnSync('bash', [...options, file], {
    cwd: folder, timeout: TIMEOUT_MS,
    env: { ...env, FAKE_SSH_EXIT: String(sshExit), SERVER: 'deploy@cafe', VERSION: '0'.repeat(40), GITHUB_REPOSITORY: 'binh/cafe' },
  }).status;
}

expect('A healthy new version stays, and the script succeeds', () => {
  const { ok, running } = deploy('cafe:v2', 'cafe:v1');
  return ok && running === 'cafe:v2';
});
expect('A version that needs some seconds to start is accepted', () => {
  const { ok, running } = deploy('cafe:slow', 'cafe:v1');
  return ok && running === 'cafe:slow';
});
expect('A version that does not answer: the version before it runs again, and the script fails', () => {
  const { ok, running } = deploy('cafe:broken', 'cafe:v1');
  return !ok && running === 'cafe:v1';
});
expect('A version that answers with status 500: the version before it runs again, and the script fails', () => {
  const { ok, running } = deploy('cafe:error', 'cafe:v1');
  return !ok && running === 'cafe:v1';
});
expect('A broken first version, with nothing to go back to: the script fails', () => !deploy('cafe:broken').ok);
expect('The step Deploy fails when the script on the server fails', () => runStep(0) === 0 && ![0, null].includes(runStep(1)) && !step['continue-on-error'] && !job['continue-on-error']);
rmSync(box, { recursive: true, force: true });
finish();
