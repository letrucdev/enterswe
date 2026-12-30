// Proves that a build does not show an answer of a quiz before a reader asks for it.
// Usage: node scripts/check-quizzes.mjs, after `next build`
import { globSync, readFileSync, statSync } from 'node:fs';

const QUIZZES = 'content/{quizzes,translations/*/quizzes}/**/*.yaml';
const PAGES = 'content/**/*.mdx';
/** Everything that a browser can load: scripts, and the pages and routes made during the build. */
const SERVED = ['.next/static/**/*.{js,json,txt}', '.next/server/app/**/*.{html,rsc,body,meta,txt,json}'];
const QUESTION = /^ +- (?:question|text): .+$/gm;
const ANSWER = /^\s+(reason|explanation): (.+)$/gm;
/** Parts of a sentence, without the characters that HTML and JSON escape, and without code, which gets its own element. */
const PHRASE = /[\p{L}\p{N} ,]{20,}/gu;

/** Links and emphasis, which are not in the text of the page. */
const MARKUP = /\*|\[|\]\([^)]*\)/g;

const read = (path) => readFileSync(path, 'utf8');
const getPhrases = (text) => (text.match(PHRASE) ?? []).map((phrase) => phrase.trim());

const quizzes = globSync(QUIZZES);
// An answer may repeat a phrase of a lesson or of a question. Finding it on a page then proves nothing.
const pages = [
  ...globSync(PAGES).map((path) => read(path).replace(MARKUP, '')),
  ...quizzes.flatMap((path) => read(path).match(QUESTION)),
].join('\n');
const secrets = new Map();
for (const file of quizzes) {
  const found = new Set();
  for (const [, kind, answer] of read(file).matchAll(ANSWER)) {
    for (const phrase of getPhrases(answer)) {
      if (pages.includes(phrase)) continue;
      secrets.set(phrase, file);
      found.add(kind);
    }
  }
  if (found.size < 2) throw new Error(`${file}: no reason or no explanation has a phrase to search for`);
}
/** Folders of routes such as `llms.txt` match, too. */
const served = globSync(SERVED).filter((path) => statSync(path).isFile());
if (secrets.size === 0 || served.length === 0) throw new Error('Needs quizzes and the output of `next build`.');

let leaks = 0;
for (const path of served) {
  for (const phrase of new Set(getPhrases(read(path)))) {
    if (!secrets.has(phrase)) continue;
    leaks += 1;
    console.log(`${path} shows an answer of ${secrets.get(phrase)}: ${phrase}`);
  }
}
console.log(`${secrets.size} phrases of answers, ${served.length} files, ${leaks} leaks`);
process.exitCode = leaks > 0 ? 1 : 0;
