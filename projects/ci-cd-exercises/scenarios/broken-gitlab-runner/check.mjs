import { expect, finish, list, readYaml } from '../../lib/check.mjs';

const pipeline = readYaml('.gitlab-ci.yml');
const { test, 'build-image': build } = pipeline;
const setting = (job, key) => job[key] ?? pipeline.default?.[key] ?? pipeline[key];
const commands = (job) => list(job.script).flat().join('\n');
const isTags = (job, tag) => {
  const tags = list(setting(job, 'tags'));
  return tags.length === 1 && tags[0] === tag;
};
const text = (condition) => String(condition).replace(/["'\s]/g, '');
const ONLY_MAIN = new Set(['$CI_COMMIT_BRANCH==$CI_DEFAULT_BRANCH', '$CI_COMMIT_BRANCH==main', '$CI_COMMIT_REF_NAME==$CI_DEFAULT_BRANCH', '$CI_COMMIT_REF_NAME==main']);
const runsOnlyOnMain = (job) => {
  // A rule with `when: never` adds nothing. Every other rule must ask for main.
  const adding = list(job.rules).filter((rule) => rule.when !== 'never');
  return adding.length > 0 && adding.every((rule) => ONLY_MAIN.has(text(rule.if)));
};

expect('test asks for the runner with the tag linux, written as on the runner', () => isTags(test, 'linux'));
expect('test runs on every branch', () => !test.rules && !test.only && !test.except && !pipeline.workflow);
expect('test still installs the libraries and runs the tests', () => /npm ci[\s\S]*npm (run )?test/.test(commands(test)));
expect('build-image asks for the runner with the tag image', () => isTags(build, 'image'));
expect('build-image exists only in pipelines of main', () => runsOnlyOnMain(build));
expect('build-image has the service docker:29-dind', () =>
  list(setting(build, 'services')).some((service) => (service.name ?? service) === 'docker:29-dind'));
expect('The tag of the image is the commit id', () => /docker (image )?build[^\n]*(--tag|-t)[= ]"?[a-z0-9./_-]+:"?\$\{?CI_COMMIT_(SHORT_)?SHA\}?/.test(commands(build)));
finish();
