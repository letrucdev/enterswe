// Checks lessons against the rules in .claude/skills/write-lesson/SKILL.md.
// Usage: node scripts/check-lessons.mjs [--links] <file or folder>...
import { existsSync, readFileSync, statSync, globSync } from 'node:fs';

/** The fixed texts of a lesson, and how many words it may show: the same content takes more words in English. */
const TEXTS = {
  vi: {
    maxWords: 1200,
    sections: ['## Lý thuyết', '## Cơ chế hoạt động', '## Giải thích code', '## Thực hành'],
    readMore: 'Đọc kỹ hơn: ',
    warmUp: '<Exercise title="Khởi động',
  },
  en: {
    maxWords: 1440,
    sections: ['## Theory', '## How it works', '## Code explained', '## Practice'],
    readMore: 'Read more: ',
    warmUp: '<Exercise title="Warm-up',
  },
};
const WARM_UP_LEVELS = /\/(fresher|junior|java|javascript)\//;
/** How much longer a lesson may be that also teaches something the reader has not met anywhere else, here SQL itself. */
const LONGER_LESSONS = { 'nodejs/fresher/sql.mdx': 1.25 };
const MAX_INLINE_LINES = 3;
const MAX_FIRST_EXAMPLE_LINES = 15;
const TESTED_LANGUAGES = new Set(['java', 'ts', 'js', 'sql']);
const LINK_TIMEOUT_MS = 20_000;

const FENCE = /^```(\w*)[^\n]*\n([\s\S]*?)^```/gm;
const INCLUDE = /<include[^>]*>([^<#]+)(?:#([^<]+))?<\/include>/g;
const COLLAPSED = /<(Advanced|Hint|Solution)\b[\s\S]*?<\/\1>/g;

function countLines(code) {
  return code.split('\n').filter((line) => line.trim()).length;
}

function readIncluded(path, region) {
  const code = readFileSync(path, 'utf8').replaceAll('\r', '');
  if (!region) return code;
  const lines = code.split('\n');
  const isMarker = (line, keyword) => line.includes(`#${keyword} ${region}`) && line.trim().endsWith(region);
  return lines.slice(lines.findIndex((line) => isMarker(line, 'region')) + 1, lines.findIndex((line) => isMarker(line, 'endregion'))).join('\n');
}

/** Words that a reader sees before opening anything. */
function countWords(body) {
  const prose = body.replace(COLLAPSED, '').replace(FENCE, '').replace(INCLUDE, '').replace(/<Uml[\s\S]*?\/>/g, '').replace(/\]\([^)]*\)/g, ']');
  return prose.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

/** The questions of a lesson have the same path below `quizzes`. */
const getQuizPath = (path) => path.replace('/docs/', '/quizzes/').replace(/\.mdx$/, '.yaml');

function checkLesson(path, text) {
  const problems = [];
  const language = path.replaceAll('\\', '/').match(/content\/translations\/([^/]+)\//)?.[1];
  const { sections, readMore, warmUp, maxWords } = TEXTS[language ?? 'en'];
  const body = text.replace(/^---[\s\S]*?\n---\n/, '');
  const positions = sections.map((section) => body.indexOf(`\n${section}\n`));
  if (positions.some((position, index) => position === -1 || position < (positions[index - 1] ?? 0))) {
    return [`needs these sections in order: ${sections.join(', ')}`];
  }

  const theory = body.slice(positions[0], positions[1]);
  const concepts = theory.split(/^### /m).slice(1);
  if (concepts.length === 0) problems.push('the theory needs one ### heading for each concept');
  const examples = [...theory.matchAll(INCLUDE)];
  if (examples.length === 0) problems.push('the theory needs a small example from projects/');
  else {
    const [, file, region] = examples[0];
    const lines = countLines(readIncluded(file, region));
    if (lines > MAX_FIRST_EXAMPLE_LINES) problems.push(`the first example has ${lines} lines, at most ${MAX_FIRST_EXAMPLE_LINES}`);
  }
  if (!theory.includes(readMore)) problems.push(`the theory needs a "${readMore.trim()}" line with the official docs`);
  if (!body.includes('<Uml ')) problems.push('needs a diagram');
  if (!existsSync(getQuizPath(path))) problems.push(`needs a quiz: ${getQuizPath(path)}`);
  if (WARM_UP_LEVELS.test(path) && !body.includes(warmUp)) problems.push('needs a warm-up exercise');

  for (const [, language, code] of body.matchAll(FENCE)) {
    if (TESTED_LANGUAGES.has(language) && countLines(code) > MAX_INLINE_LINES) {
      problems.push(`pasted ${language} code longer than ${MAX_INLINE_LINES} lines: ${code.trim().split('\n')[0]}`);
    }
  }
  const words = countWords(body);
  const limit = maxWords * (Object.entries(LONGER_LESSONS).find(([lesson]) => path.replaceAll('\\', '/').endsWith(lesson))?.[1] ?? 1);
  if (words > limit) problems.push(`${words} words, at most ${limit}`);
  return problems;
}

async function checkLink(url) {
  const [address, anchor] = url.split('#');
  try {
    const response = await fetch(address, { signal: AbortSignal.timeout(LINK_TIMEOUT_MS) });
    if (!response.ok) return `${response.status} ${url}`;
    if (!anchor) return;
    const html = await response.text();
    const id = decodeURIComponent(anchor);
    const marks = [`id="${id}"`, `id='${id}'`, `id = '${id}'`, `id=${id} `, `id=${id}>`, `name="${id}"`, `id="user-content-${id}"`];
    return marks.some((mark) => html.includes(mark)) ? undefined : `no such section: ${url}`;
  } catch (error) {
    return `${error.message}: ${url}`;
  }
}

const args = process.argv.slice(2);
const targets = args.filter((arg) => !arg.startsWith('--'));
const files = targets.flatMap((target) => (statSync(target).isDirectory() ? globSync(`${target}/**/*.mdx`) : [target]))
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => !file.endsWith('/index.mdx') && !file.endsWith('/setup.mdx') && !file.includes('/project/'));
if (files.length === 0) throw new Error('Name at least one lesson or folder.');

let failed = 0;
const links = new Set();
for (const file of files) {
  const text = readFileSync(file, 'utf8').replaceAll('\r', '');
  for (const [, url] of text.matchAll(/\]\((https?:[^)\s]+)\)/g)) links.add(url);
  const problems = checkLesson(file, text);
  failed += problems.length;
  for (const problem of problems) console.log(`${file}: ${problem}`);
}
if (args.includes('--links')) {
  const broken = (await Promise.all([...links].map(checkLink))).filter(Boolean);
  failed += broken.length;
  for (const problem of broken) console.log(problem);
}
console.log(`${files.length} lessons, ${links.size} links, ${failed} problems`);
process.exitCode = failed > 0 ? 1 : 0;
