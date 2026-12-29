import { repositoryUrl } from './shared';

/** Sample source that lessons show. A code block title that starts with it is a path in the repository. */
export const samplesDir = 'projects/';

export interface CodeSource {
  directory: string;
  fileName: string;
  url: string;
}

/** Reads a title such as `projects/app/src/Main.java#L3-L9`, or returns undefined for any other title. */
export function parseCodeSource(title: string): CodeSource | undefined {
  if (!title.startsWith(samplesDir)) return;
  const [path] = title.split('#');
  const nameStart = path.lastIndexOf('/') + 1;
  return {
    directory: path.slice(0, nameStart),
    fileName: path.slice(nameStart),
    url: `${repositoryUrl}/blob/main/${encodeURI(title)}`,
  };
}
