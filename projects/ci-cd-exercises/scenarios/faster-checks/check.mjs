import { existsSync, readFileSync } from 'node:fs';
import { action, commands, expect, finish, list, readYaml } from '../../lib/check.mjs';

const workflow = readYaml('.github/workflows/test.yml');
const { lint, test } = workflow.jobs ?? {};
const both = [lint, test];
const matrix = test?.strategy?.matrix ?? {};
const [versionKey] = Object.keys(matrix).filter((key) => list(matrix[key]).map((version) => Number.parseInt(version, 10)).sort().join() === '24,26');
const upload = action(test, 'actions/upload-artifact');
const usesVersion = (text) => new RegExp(`\\$\\{\\{\\s*matrix\\.${versionKey}\\s*\\}\\}`).test(String(text));
const runsAfterFailure = (condition) => /always\(\)|cancelled\(\)|failure\(\)/.test(String(condition));
const concurrency = workflow.concurrency ?? {};

expect('The job lint runs npm run lint', () => /npm run lint/.test(commands(lint)));
expect('The job test runs npm test', () => /npm (test|t|run test)(\s|$)/.test(commands(test)));
expect('No job waits for the other', () => both.every((job) => list(job.needs).length === 0));
expect('Both jobs get the code and install the libraries', () => both.every((job) => action(job, 'actions/checkout') && /npm ci/.test(commands(job))));
expect('Both jobs use the npm cache of setup-node', () => both.every((job) => action(job, 'actions/setup-node').with.cache === 'npm'));
expect('The matrix of test has Node.js 24 and 26, and setup-node uses it', () => versionKey && usesVersion(action(test, 'actions/setup-node').with['node-version']));
expect('A failure does not stop the other version', () => test.strategy['fail-fast'] === false);
expect('The tests write report.xml', () => /report\.xml/.test(commands(test)));
expect('report.xml is uploaded', () => /report\.xml/.test(upload.with.path));
expect('The upload also runs after a failed test', () => runsAfterFailure(upload.if) && !/^\W*failure\(\)\W*$/.test(upload.if));
expect('The name of the artifact contains the version', () => usesVersion(upload.with.name));
expect('A new push cancels the older run', () => concurrency['cancel-in-progress'] === true && /github\.(ref|head_ref)/.test(concurrency.group));
expect('Every job has timeout-minutes, at most 10', () => both.every((job) => job['timeout-minutes'] > 0 && job['timeout-minutes'] <= 10));
expect('src/hours.js works on Node.js 24, without Temporal', () => existsSync('test/hours.test.js') && !/\bTemporal\b/.test(readFileSync('src/hours.js', 'utf8')));
finish();
