import { readFileSync } from 'node:fs';

/** The parts of a .cpuprofile file that this report needs. */
export interface CpuProfile {
  nodes: { id: number; callFrame: { functionName: string; url: string; lineNumber: number } }[];
  samples: number[];
  timeDeltas: number[];
}

// #region self-time
/** Adds up the time of the samples in which each function was at the top of the stack. */
export function selfTimes({ nodes, samples, timeDeltas }: CpuProfile): Map<string, number> {
  const names = new Map(nodes.map(({ id, callFrame }) => [id, callFrame.functionName || '(anonymous)']));
  const times = new Map<string, number>();
  samples.forEach((id, i) => {
    const name = names.get(id)!;
    times.set(name, (times.get(name) ?? 0) + timeDeltas[i]! / 1_000);
  });
  return times;
}
// #endregion self-time

if (import.meta.main) {
  const profile = JSON.parse(readFileSync(process.argv[2]!, 'utf8')) as CpuProfile;
  const top = [...selfTimes(profile)].sort(([, a], [, b]) => b - a).slice(0, 5);
  for (const [name, ms] of top) console.log(`${ms.toFixed(0).padStart(6)} ms  ${name}`);
}
