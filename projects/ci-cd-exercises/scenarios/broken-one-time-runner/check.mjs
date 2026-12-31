// Runs one-job.sh with replacements for docker, curl and jq, so no runner starts and nothing is sent to GitHub.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { expect, finish } from '../../lib/check.mjs';

const POWERFUL = 'powerful-token-4711';
const REGISTRATION = 'registration-token-1234';
const LIMIT_SCRIPT = '/opt/cafe-runner/limit-network.sh';
const TIMEOUT_MS = 30_000;
const box = mkdtempSync(join(tmpdir(), 'cafe-check-')).replaceAll('\\', '/');

const FAKES = {
  // "docker run" writes down what the container would get. Every other docker command succeeds.
  docker: `
[ "$1" = run ] || exit 0
printf '%s\\0' "$@" > "$BOX/args"
env -0 > "$BOX/env"
case " $* " in *" --interactive "*|*" -i "*|*" -it "*) cat > "$BOX/stdin" ;; *) : > "$BOX/stdin" ;; esac`,
  // GitHub gives a registration token only to somebody who has the powerful token.
  curl: `
sent="$*"
for arg; do case "$arg" in @*) sent="$sent $(cat "\${arg#@}")" ;; esac; done
case "$sent" in *${POWERFUL}*registration-token*|*registration-token*${POWERFUL}*) ;; *) echo "curl: (22) The requested URL returned error: 401" >&2; exit 22 ;; esac
printf '{\\n  "token": "${REGISTRATION}",\\n  "expires_at": "2027-01-01T00:00:00Z"\\n}\\n'`,
  jq: `sed -n 's/.*"token": *"\\([^"]*\\)".*/\\1/p'`,
  // Writes down the time. A script that would try again after the wait ends here.
  sleep: 'echo "$1" >> "$BOX/slept"; [ -z "${STOP_AT_SLEEP:-}" ] || kill "$PPID"',
};
for (const [name, code] of Object.entries(FAKES)) writeFileSync(join(box, name), `#!/usr/bin/env bash\n${code.trim()}\n`, { mode: 0o755 });
writeFileSync(join(box, 'header'), `Authorization: Bearer ${POWERFUL}\n`);
writeFileSync(join(box, 'expired'), 'Authorization: Bearer expired-token\n');

const env = { ...process.env, PATH: `${box}${delimiter}${process.env.PATH ?? process.env.Path}`, BOX: box, REPO: 'binh/cafe-private', HEADER_FILE: `${box}/header` };
const result = spawnSync('bash', ['runner/one-job.sh'], { env, timeout: TIMEOUT_MS, encoding: 'utf8' });
const recorded = (name) => (existsSync(join(box, name)) ? readFileSync(join(box, name), 'utf8') : '');
const args = recorded('args').split('\0').slice(0, -1);
const stdin = recorded('stdin');
/** The longest time that the script slept, in seconds. */
const slept = () => Math.max(0, ...recorded('slept').split('\n').map((time) => /^\d+[sm]?$/.test(time) ? Number.parseInt(time, 10) * (time.endsWith('m') ? 60 : 1) : 0));
const sleptBeforeJob = slept();
const outside = Object.fromEntries(recorded('env').split('\0').map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]));

/** The values of an option of "docker run", for "--name value" and "--name=value". */
const values = (...names) => args.flatMap((arg, index) => {
  if (names.includes(arg)) return [args[index + 1] ?? ''];
  const name = names.find((one) => one.startsWith('--') && arg.startsWith(`${one}=`));
  return name ? [arg.slice(name.length + 1)] : [];
});
/** Everything that a job in the container could read: the command, the variables and the input. */
const readable = [
  ...args, stdin,
  ...values('--env', '-e').filter((value) => !value.includes('=')).map((name) => outside[name] ?? ''),
  ...values('--env-file').map((file) => (existsSync(file) ? readFileSync(file, 'utf8') : '')),
].join('\n');

// The same script again, with an access token that GitHub refuses.
rmSync(join(box, 'args'), { force: true });
rmSync(join(box, 'slept'), { force: true });
spawnSync('bash', ['runner/one-job.sh'], { env: { ...env, HEADER_FILE: `${box}/expired`, STOP_AT_SLEEP: 'yes' }, timeout: TIMEOUT_MS, encoding: 'utf8' });
const refused = { slept: slept(), started: recorded('args') !== '' };
rmSync(box, { recursive: true, force: true });

/** The options of "docker run" that a safe runner may have. All others, such as --volume or --cap-add, are refused. */
const FLAGS = ['--rm', '--interactive', '-i', '--tty', '-t', '-it', '-ti', '--init', '--read-only', '--quiet', '-q'];
const WITH_VALUE = ['--name', '--hostname', '-h', '--pull', '--platform', '--network', '--net', '--memory', '-m', '--memory-swap', '--cpus', '--pids-limit', '--cap-drop', '--security-opt', '--env', '-e', '--env-file', '--label', '-l', '--workdir', '-w', '--tmpfs', '--shm-size', '--ulimit', '--log-driver', '--log-opt', '--stop-timeout', '--entrypoint'];
/** The options before the name of the image that are not in the lists above. */
const refusedOptions = [];
for (let index = 1; index < args.length && args[index].startsWith('-'); index += 1) {
  const [name] = args[index].split('=');
  if (WITH_VALUE.includes(name)) index += args[index].includes('=') ? 0 : 1;
  else if (!FLAGS.includes(args[index])) refusedOptions.push(args[index]);
}
const securityOptions = values('--security-opt');

/** The commands for the container, with continued lines in one line. */
const inside = args.join('\n').replaceAll('\\\n', ' ');

/** The settings under [Service]. Lines that start with # do not count. */
const settings = existsSync('runner/cafe-runner.service')
  ? readFileSync('runner/cafe-runner.service', 'utf8').split(/^(?=\[)/m).filter((section) => section.startsWith('[Service]')).join('\n').split(/\r?\n/).filter((line) => /^[A-Z]\w*=/.test(line)).map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1).trim()])
  : [];
const setting = (name) => settings.filter(([key]) => key === name).map(([, value]) => value);

if (refusedOptions.length > 0) console.log(`These options of docker run are not allowed here: ${refusedOptions.join(' ')}`);
if (result.status !== 0) console.log(`one-job.sh ended with an error: ${(result.stderr ?? '').trim().split('\n').at(-1)}`);
expect('one-job.sh works, and starts the container cafe-runner', () => result.status === 0 && values('--name').includes('cafe-runner'));
expect('The access token never enters the container', () => args.length > 0 && !readable.includes(POWERFUL));
expect('The container gets the registration token through standard input, and nowhere else', () => stdin.trim() === REGISTRATION && !args.join('\n').includes(REGISTRATION));
expect('The runner takes one job, and has the label cafe', () => /config\.sh[^\n]*--ephemeral/.test(inside) && /--labels[ =]['"]?cafe\b/.test(inside));
expect('The container is deleted after the job', () => args.includes('--rm') && values('--restart').length === 0);
expect('The container gets no folder of the server, no Docker and no more rights', () => args.length > 0 && refusedOptions.length === 0 && !args.some((arg) => arg.includes('docker.sock')) && values('--cap-drop').some((value) => value.toUpperCase() === 'ALL') && securityOptions.length > 0 && securityOptions.every((value) => /^no-new-privileges([:=]true)?$/.test(value)));
expect('The container uses the network cafe-jobs', () => values('--network', '--net').join() === 'cafe-jobs');
expect('The service limits the network before each start', () => setting('ExecStartPre').some((value) => value.replace(/^[-+!@:]+/, '').split(' ').includes(LIMIT_SCRIPT)));
expect('When GitHub refuses the access token, the script waits 5 minutes and starts no container', () => refused.slept >= 300 && !refused.started);
expect('The service starts a new runner 5 seconds after each job', () => setting('Restart').at(-1) === 'always' && /^5(s|sec)?$/.test(setting('RestartSec').at(-1) ?? '') && sleptBeforeJob < 60);
finish();
