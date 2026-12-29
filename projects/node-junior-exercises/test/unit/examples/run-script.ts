import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

/** Runs an example the way the lesson tells the reader to, and returns what it prints. */
export async function runScript(file: string): Promise<string[]> {
  const { stdout } = await promisify(execFile)(process.execPath, [file]);
  return stdout.trimEnd().split('\n');
}
