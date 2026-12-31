import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

/** Runs one example the way the lesson says, and returns the lines it prints. */
export async function runExample(name: string, ...flags: string[]): Promise<string[]> {
  const { stdout } = await promisify(execFile)(process.execPath, [...flags, `src/examples/${name}.ts`]);
  return stdout.trimEnd().split(/\r?\n/);
}
