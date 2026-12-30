// Helpers for the check.mjs of each exercise. They run in the folder work/cafe.
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

let failed = false;

/** Reads a YAML file. Stops with a clear message when it is missing or is not valid YAML. */
export function readYaml(path) {
  if (!existsSync(path)) stop(`The file ${path} does not exist yet`);
  try {
    return parse(readFileSync(path, 'utf8')) ?? {};
  } catch (error) {
    return stop(`${path} is not valid YAML: ${error.message}`);
  }
}

function stop(message) {
  console.log(`TODO  ${message}`);
  console.log('Not finished yet');
  process.exit(1);
}

/** Prints one line. `test` returns true when the requirement is met; an exception counts as not met. */
export function expect(text, test) {
  let ok = false;
  try {
    ok = Boolean(test());
  } catch {
    // A missing key means that the requirement is not met yet.
  }
  console.log(`${ok ? 'OK  ' : 'TODO'}  ${text}`);
  failed ||= !ok;
}

export function finish() {
  console.log(failed ? 'Not finished yet' : 'Done');
  process.exit(failed ? 1 : 0);
}

/** A value that may be written alone or as a list, always as a list. */
export const list = (value) => (value === undefined || value === null ? [] : Array.isArray(value) ? value : [value]);

/** The names of the events, for `on: push`, `on: [push]` and `on: { push: ... }`. */
export const events = (workflow) => (typeof workflow.on === 'object' && !Array.isArray(workflow.on) ? Object.keys(workflow.on) : list(workflow.on));

/** All commands of the `run` steps of a job, in one text. */
export const commands = (job) => list(job?.steps).map((step) => step.run ?? '').join('\n');

/** The first step that uses an action, such as `actions/checkout`, in any version. */
export const action = (job, name) => list(job?.steps).find((step) => step.uses?.split('@')[0] === name);
