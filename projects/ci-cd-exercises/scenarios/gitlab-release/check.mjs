import { expect, finish, list } from '../../lib/check.mjs';
import { commands, job, pipeline, run, text } from './pipeline.mjs';

const branch = 'add-tea';
const mergeRequest = run({ CI_PIPELINE_SOURCE: 'merge_request_event', CI_MERGE_REQUEST_IID: '1', CI_MERGE_REQUEST_ID: '1', CI_COMMIT_REF_NAME: branch, CI_MERGE_REQUEST_SOURCE_BRANCH_NAME: branch, CI_MERGE_REQUEST_TARGET_BRANCH_NAME: 'main' });
const push = { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: branch, CI_COMMIT_REF_NAME: branch };
const branchWithRequest = run({ ...push, CI_OPEN_MERGE_REQUESTS: 'binh/cafe!1' });
const branchAlone = run(push);
const main = run({ CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'main', CI_COMMIT_REF_NAME: 'main', CI_COMMIT_REF_PROTECTED: 'true' });
const started = [mergeRequest, branchWithRequest].filter((jobs) => Object.keys(jobs).length);
const automatic = (jobs, ...names) => names.every((name) => jobs[name] === 'on_success');

const extendsNode = (name, seen = []) =>
  list(pipeline[name]?.extends).some((parent) => parent === '.node' || (!seen.includes(parent) && extendsNode(parent, [...seen, parent])));

const caches = (name) => list(job(name).cache).some((cache) =>
  list(cache.key?.files).includes('package-lock.json') &&
  list(cache.paths).some((path) => {
    const folder = String(path).replace(/^\.\//, '').replace(/\/.*$/, '');
    const used = [commands(job(name)).match(/npm ci.*--cache[ =]["']?(?:\$CI_PROJECT_DIR\/|\.\/)?([^\s"'/]+)/)?.[1], ...['npm_config_cache', 'NPM_CONFIG_CACHE'].map((key) => ({ ...pipeline.variables, ...job(name).variables })[key]?.replace(/^\$CI_PROJECT_DIR\/|^\.\//, '').replace(/\/$/, ''))];
    return folder && folder !== '~' && used.includes(folder);
  }));

expect('A push to a branch with an open merge request starts one pipeline, with lint and test', () => started.length === 1 && automatic(started[0], 'lint', 'test'));
expect('A change on main starts lint and test', () => automatic(main, 'lint', 'test'));
expect('lint and test extend the hidden job .node, which has the image', () => /^node:/.test(pipeline['.node'].image?.name ?? pipeline['.node'].image) && extendsNode('lint') && extendsNode('test'));
expect('"npm ci" is there only once, and both jobs run it before their own command', () =>
  text.match(/npm ci/g).length === 1 && /npm ci[\s\S]*npm run lint/.test(commands(job('lint'))) && /npm ci[\s\S]*npm (run )?test/.test(commands(job('test'))));
expect('lint and test cache the folder that npm ci --cache uses, with a key from package-lock.json', () => caches('lint') && caches('test'));
expect('test writes report.xml in the format junit', () => /--test-reporter[= ]junit/.test(commands(job('test'))) && /--test-reporter-destination[= ](\.\/)?report\.xml/.test(commands(job('test'))));
expect('GitLab gets report.xml as a junit report', () => list(job('test').artifacts.reports.junit).some((path) => /^(\.\/)?report\.xml$/.test(path)));
expect('send-menu is on main, and waits for a click', () => main['send-menu'] === 'manual' && /node scripts\/send-menu\.js/.test(commands(job('send-menu'))) && /^node:/.test(job('send-menu').image?.name ?? job('send-menu').image));
expect('send-menu is not in the pipeline of another branch or of a merge request', () => ![mergeRequest, branchWithRequest, branchAlone].some((jobs) => 'send-menu' in jobs) && 'send-menu' in pipeline);
expect('send-menu belongs to the environment kitchen', () => (job('send-menu').environment?.name ?? job('send-menu').environment) === 'kitchen');
finish();
