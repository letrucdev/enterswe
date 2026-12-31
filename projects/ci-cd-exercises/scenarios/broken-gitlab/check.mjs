import { existsSync } from 'node:fs';
import { expect, finish, list, readYaml } from '../../lib/check.mjs';

if (!existsSync('.gitlab-ci.yml')) {
  expect('GitLab finds the file: it has exactly the name that GitLab looks for', () => false);
  finish();
}

const pipeline = readYaml('.gitlab-ci.yml');
const { lint, test, stages } = pipeline;
const before = (job) => list(job.before_script ?? pipeline.default?.before_script ?? pipeline.before_script);
const commands = (job) => [...before(job), ...list(job.script)].flat().join('\n');
const isNode = (job) => {
  const image = job.image ?? pipeline.default?.image ?? pipeline.image;
  return String(image?.name ?? image).startsWith('node:');
};

expect('GitLab finds the file: .gitlab-ci.yml', () => true);
expect('Only jobs and settings are at the left edge: script belongs to a job', () => !('script' in pipeline));
expect('lint installs the libraries and runs the linter', () => isNode(lint) && /npm ci[\s\S]*npm run lint/.test(commands(lint)));
expect('test installs the libraries and runs the tests', () => isNode(test) && /npm ci[\s\S]*npm (run )?test/.test(commands(test)));
expect('No job asks for a tag that your runner does not have', () =>
  [pipeline.default, lint, test].every((part) => list(part?.tags).length === 0));
expect('lint is in the stage check, test is in the stage test, and check comes first', () =>
  lint.stage === 'check' && (test.stage ?? 'test') === 'test' && stages.indexOf('check') >= 0 && stages.indexOf('check') < stages.indexOf('test'));
finish();
