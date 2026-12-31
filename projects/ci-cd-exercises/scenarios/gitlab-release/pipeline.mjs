// Reads a GitLab pipeline like GitLab does, as far as this exercise needs it: include, extends, default and rules.
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { list, readYaml } from '../../lib/check.mjs';

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Objects are joined key by key; everything else is replaced, as in GitLab. */
function merge(base, extra) {
  const result = { ...base };
  for (const [key, value] of Object.entries(extra ?? {})) result[key] = isObject(result[key]) && isObject(value) ? merge(result[key], value) : value;
  return result;
}

const files = [];

function load(path) {
  readYaml(path); // stops with a message when the file is missing or not valid
  files.push(readFileSync(path, 'utf8'));
  const { include, ...own } = parse(files.at(-1), { merge: true }) ?? {};
  let result = {};
  for (const entry of list(include)) {
    const local = (typeof entry === 'string' ? entry : entry.local)?.replace(/^\//, '');
    if (local && existsSync(local)) result = merge(result, load(local));
    else console.log(`TODO  The included file ${local} does not exist`);
  }
  return merge(result, own);
}

export const pipeline = load('.gitlab-ci.yml');
/** All files without their comments. */
export const text = files.join('\n').replace(/^\s*#.*$|\s#.*$/gm, '');

/** A job with everything that it gets from extends and default. */
export function job(name, seen = []) {
  if (!pipeline[name] || seen.includes(name)) throw new Error(`No job ${name}`);
  let result = {};
  for (const parent of list(pipeline[name].extends)) result = merge(result, job(parent, [...seen, name]));
  result = merge(result, pipeline[name]);
  if (seen.length) return result;
  const { image, before_script, cache } = pipeline;
  return { ...Object.fromEntries(Object.entries({ image, before_script, cache }).filter(([, value]) => value)), ...pipeline.default, ...result };
}

export const commands = (value) => [...list(value.before_script), ...list(value.script)].flat(9).join('\n');

/** The value of an expression such as $CI_COMMIT_BRANCH == "main" && $X. */
export function evaluate(expression, variables) {
  const tokens = String(expression).match(/"[^"]*"|'[^']*'|\$\w+|==|!=|=~|!~|&&|\|\||[()]|\/(?:\\.|[^/])+\/i?|null/g) ?? [];
  const value = () => {
    const token = tokens.shift();
    if (token === '(') {
      const inner = or();
      tokens.shift();
      return inner;
    }
    if (token === 'null' || token === undefined) return null;
    if (token.startsWith('$')) return variables[token.slice(1)] ?? null;
    if (token.startsWith('/')) return new RegExp(token.slice(1, token.lastIndexOf('/')), token.endsWith('i') ? 'i' : '');
    return token.slice(1, -1);
  };
  const compare = () => {
    const left = value();
    const operator = tokens[0];
    if (!['==', '!=', '=~', '!~'].includes(operator)) return left;
    tokens.shift();
    const right = value();
    if (operator === '==') return left === right;
    if (operator === '!=') return left !== right;
    const found = right instanceof RegExp && right.test(left ?? '');
    return operator === '=~' ? found : !found;
  };
  const and = () => {
    let result = compare();
    while (tokens[0] === '&&') {
      tokens.shift();
      const right = compare();
      result = result && right;
    }
    return result;
  };
  const or = () => {
    let result = and();
    while (tokens[0] === '||') {
      tokens.shift();
      const right = and();
      result = result || right;
    }
    return result;
  };
  return Boolean(or());
}

const match = (rules, variables) => list(rules).find((rule) => rule.if === undefined || evaluate(rule.if, variables));

/** The jobs of the pipeline for one event: { name: 'on_success' | 'manual' }. Empty means that no pipeline starts. */
export function run(variables) {
  const all = { CI_DEFAULT_BRANCH: 'main', ...variables };
  const workflow = pipeline.workflow?.rules;
  if (workflow) {
    const rule = match(workflow, all);
    if (!rule || rule.when === 'never') return {};
  }
  const jobs = {};
  const settings = ['default', 'include', 'stages', 'variables', 'workflow', 'image', 'cache', 'before_script', 'after_script', 'services', 'spec'];
  for (const name of Object.keys(pipeline)) {
    if (name.startsWith('.') || settings.includes(name)) continue;
    const { rules, when = 'on_success' } = job(name);
    // Without rules anywhere, GitLab leaves a job out of merge request pipelines.
    if (!rules && !workflow && all.CI_PIPELINE_SOURCE === 'merge_request_event') continue;
    const rule = rules ? match(rules, all) : {};
    const result = rule && (rule.when ?? when);
    if (result && result !== 'never') jobs[name] = result;
  }
  return jobs;
}
