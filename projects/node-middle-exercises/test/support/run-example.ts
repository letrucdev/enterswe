import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

/** Runs one example the way the lesson says, and returns the lines it prints. */
export async function runExample(name: string, env: NodeJS.ProcessEnv = {}): Promise<string[]> {
  const { stdout } = await promisify(execFile)(process.execPath, [`src/examples/${name}.ts`], {
    env: { ...process.env, ...env },
  });
  return stdout.trimEnd().split('\n');
}
