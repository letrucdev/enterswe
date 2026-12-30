// Proves that a build does not show an answer of a quiz before a reader asks for it.
// Usage: node scripts/check-quizzes.mjs, after `next build`
import { globSync, readFileSync, statSync } from 'node:fs';

const QUIZZES = 'content/{quizzes,translations/*/quizzes}/**/*.yaml';
/** Everything that a browser can load: scripts, and the pages and routes made during the build. */
const SERVED = ['.next/static/**/*.{js,json,txt}', '.next/server/app/**/*.{html,rsc,body,meta,txt,json}'];
const ANSWER = /^\s+(?:reason|explanation): (.+)$/gm;
/** Without the characters that HTML and JSON escape, and without code, which gets its own element. */
const PLAIN_TEXT = /[\p{L}\p{N} .,]+/gu;
const MIN_LENGTH = 20;

const answers = globSync(QUIZZES).flatMap((file) =>
  [...readFileSync(file, 'utf8').matchAll(ANSWER)].map(([, answer]) => {
    const [longest] = answer.match(PLAIN_TEXT).map((part) => part.trim()).sort((a, b) => b.length - a.length);
    if (longest.length < MIN_LENGTH) throw new Error(`${file}: too short to search for: ${answer}`);
    return { file, text: longest };
  }),
);
/** Folders of routes such as `llms.txt` match, too. */
const served = globSync(SERVED).filter((path) => statSync(path).isFile());
if (answers.length === 0 || served.length === 0) throw new Error('Needs quizzes and the output of `next build`.');

let leaks = 0;
for (const path of served) {
  const content = readFileSync(path, 'utf8');
  for (const { file, text } of answers) {
    if (!content.includes(text)) continue;
    leaks += 1;
    console.log(`${path} shows an answer of ${file}: ${text}`);
  }
}
console.log(`${answers.length} answers, ${served.length} files, ${leaks} leaks`);
process.exitCode = leaks > 0 ? 1 : 0;
