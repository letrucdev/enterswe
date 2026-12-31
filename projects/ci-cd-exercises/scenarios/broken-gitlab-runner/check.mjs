import { expect, finish, list, readYaml } from '../../lib/check.mjs';

const pipeline = readYaml('.gitlab-ci.yml');
const { test, 'build-image': build } = pipeline;
const setting = (job, key) => job[key] ?? pipeline.default?.[key] ?? pipeline[key];
const commands = (job) => list(job.script).flat().join('\n');
const isTags = (job, tag) => {
  const tags = list(setting(job, 'tags'));
  return tags.length === 1 && tags[0] === tag;
};
// The value of a variable, or the text main. GitLab wants quotes around a text.
const IS_MAIN = /^\$CI_COMMIT_(BRANCH|REF_NAME)==(\$CI_DEFAULT_BRANCH|"main"|'main')$/;
const asksForMain = (rule) => IS_MAIN.test(String(rule.if).replace(/\s/g, ''));
const runsOnlyOnMain = (job) => {
  const rules = list(job.rules);
  // The first rule that fits decides. On main, that must be a rule that adds the job.
  const first = rules.find((rule) => rule.if === undefined || asksForMain(rule));
  const adding = rules.filter((rule) => rule.when !== 'never');
  return first !== undefined && first.when !== 'never' && adding.every(asksForMain);
};
const imageName = (job) => setting(job, 'image')?.name ?? setting(job, 'image');

expect('test asks for the runner with the tag linux, written as on the runner', () => isTags(test, 'linux'));
expect('test runs on every branch', () => !test.rules && !test.only && !test.except && !pipeline.workflow);
expect('test still installs the libraries and runs the tests', () => /npm ci[\s\S]*npm (run )?test/.test(commands(test)));
expect('build-image asks for the runner with the tag image', () => isTags(build, 'image'));
expect('build-image exists only in pipelines of main', () => runsOnlyOnMain(build));
expect('build-image has the service docker:29-dind', () =>
  list(setting(build, 'services')).some((service) => (service.name ?? service) === 'docker:29-dind'));
expect('The tag of the image is the commit id', () => /docker (image )?build[^\n]*(--tag|-t)[= ]"?[a-z0-9./_-]+:"?\$\{?CI_COMMIT_(SHORT_)?SHA\}?/.test(commands(build)));
expect('build-image runs in an image that has the command docker', () => /^docker:/.test(imageName(build) ?? 'docker:29-cli'));
expect('docker build gets the folder of the project, written as a dot', () => /docker (image )?build[^\n]* \.\/?(\s|$)/.test(commands(build)));
finish();
