// Keeps the translations in content/translations in step with their sources.
// Usage: node scripts/translations.mjs status [language]          what is missing or stale
//        node scripts/translations.mjs check <language> [path]    compares every translation with its source
//        node scripts/translations.mjs stamp <language> [path]    records that translations match their sources of today
// A path is a file or folder below content/, such as docs/java/classes.mdx.
import { createHash } from 'node:crypto';
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';

const TRANSLATIONS = 'content/translations';
const RECORD = 'i18n/translations.json';
const SOURCES = 'content/{docs,blog,news}/**/*.{mdx,json,yaml}';
/** Written in Vietnamese, translated to English. The other languages are translated from English. */
const FIRST_TRANSLATION = 'en';
const VIETNAMESE = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
/** Also has the letters that Vietnamese shares with French or Spanish, so only the source is tested with it. */
const ACCENTS = /[à-ỹ]/i;
/** Words with accents that a translation keeps on purpose, see i18n/glossary. */
const KEPT = /Hà Nội|Đà Nẵng|Tiếng Việt|HÀ NỘI/g;

const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const slash = (path) => path.replaceAll('\\', '/');
const record = JSON.parse(read(RECORD));
const all = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1] ?? match[0]);

const languages = Object.keys(record);
const getTarget = (language, path) => `${TRANSLATIONS}/${language}/${path}`;
const getSource = (language, path) => (language === FIRST_TRANSLATION ? `content/${path}` : getTarget(FIRST_TRANSLATION, path));
const hash = (file) => createHash('sha256').update(read(file)).digest('hex').slice(0, 12);

function listPaths(language, filter = '') {
  const root = language === FIRST_TRANSLATION ? 'content/' : `${TRANSLATIONS}/${FIRST_TRANSLATION}/`;
  return globSync(SOURCES.replace('content/', root)).map((file) => slash(file).slice(root.length)).filter((path) => path.startsWith(filter)).sort();
}

function getState(language, path) {
  if (!existsSync(getTarget(language, path))) return 'missing';
  return record[language][path] === hash(getSource(language, path)) ? 'current' : 'stale';
}

/** Translated, too. Some Vietnamese words, such as "trong", have no accent that gives them away. */
const COMMENT = /(^|\s)(\/\/|#|--) .*$/gm;

/** What must be the same in both files, in the same order. */
const PARTS = {
  mdx: {
    'heading levels': (text) => all(text.replace(/^```[\s\S]*?^```/gm, ''), /^(#{2,6}) /gm),
    includes: (text) => all(text, /<include[^>]*>[^<]+<\/include>/g),
    components: (text) => all(text, /<\/?([A-Z]\w+)/g),
    'code blocks': (text) => all(text, /^```([\s\S]*?)^```/gm).map((code) => code.replace(/title="[^"]*"/, 'title').replace(COMMENT, '')),
    'external links': (text) => all(text, /\]\((https?:[^)\s]+)\)/g),
    'internal links': (text) => all(text, /\]\((\/[^)#\s]*)/g).concat(all(text, /href="(\/[^"#]*)/g)),
    'diagram kinds': (text) => all(text, /<Uml kind="(\w+)"/g),
  },
  json: { pages: (text) => (JSON.parse(text).pages ?? []).filter((page) => !page.startsWith('---')).map((page) => page.match(/\]\((.*)\)/)?.[1] ?? page) },
  yaml: { sources: (text) => all(text, /- (https?:\S+)/g), topics: (text) => all(text, /topic: (\w+)/g) },
};
/** These may move inside a sentence, so only a missing one is reported. */
const UNORDERED = new Set(['external links', 'internal links']);

/** Code with Vietnamese text in it is translated, so only its language is compared. */
const withoutTexts = (parts, source) => parts.map((part, i) => (ACCENTS.test(source[i] ?? '') ? part.split(/\s/, 1)[0] : part));

function compare(source, target, type) {
  const problems = [];
  const notes = [];
  for (const [name, find] of Object.entries(PARTS[type])) {
    const parts = find(source);
    const [before, after] = [parts, find(target)].map((found) => (UNORDERED.has(name) ? found.sort() : withoutTexts(found, parts)));
    const index = before.findIndex((part, i) => part !== after[i]);
    if (index !== -1 || before.length !== after.length) {
      const at = index === -1 ? before.length : index;
      problems.push(`${name}: ${before.length} in the source, ${after.length} here, first difference: ${JSON.stringify(before[at] ?? null)?.slice(0, 90)} / ${JSON.stringify(after[at] ?? null)?.slice(0, 90)}`);
    }
  }
  if (type === 'mdx') {
    const codes = (text) => new Set(all(text.replace(/^```[\s\S]*?^```/gm, ''), /(?<!`)`([^`\n]+)`(?!`)/g));
    const translated = codes(target);
    const lost = [...codes(source)].filter((code) => !VIETNAMESE.test(code) && !translated.has(code));
    // Correct when a gloss was dropped, so a person decides.
    if (lost.length > 0) notes.push(`inline code that is not here: ${lost.slice(0, 8).join(' | ')}`);
  }
  target.split('\n').forEach((line, index) => {
    if (VIETNAMESE.test(line.replace(KEPT, ''))) problems.push(`Vietnamese in line ${index + 1}: ${line.trim().slice(0, 100)}`);
  });
  return { problems, notes };
}

const [command, language, filter] = process.argv.slice(2);
if (command === 'status') {
  for (const name of language ? [language] : languages) {
    const states = Map.groupBy(listPaths(name), (path) => getState(name, path));
    console.log(`${name}: ${['current', 'stale', 'missing'].map((state) => `${states.get(state)?.length ?? 0} ${state}`).join(', ')}`);
    for (const path of states.get('stale') ?? []) console.log(`  stale ${path}`);
    if (language) for (const path of states.get('missing') ?? []) console.log(`  missing ${path}`);
  }
} else if ((command === 'check' || command === 'stamp') && languages.includes(language)) {
  const paths = listPaths(language, filter).filter((path) => existsSync(getTarget(language, path)));
  if (paths.length === 0) throw new Error('No translation there.');
  let failed = 0;
  for (const path of paths) {
    const { problems, notes } = compare(read(getSource(language, path)), read(getTarget(language, path)), path.split('.').pop());
    for (const problem of problems) console.log(`${path}: ${problem}`);
    for (const note of notes) console.log(`${path}: check this: ${note}`);
    failed += problems.length;
    if (command === 'stamp' && problems.length === 0) record[language][path] = hash(getSource(language, path));
  }
  if (command === 'stamp') {
    record[language] = Object.fromEntries(Object.entries(record[language]).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(RECORD, `${JSON.stringify(record, null, 2)}\n`);
  }
  console.log(`${paths.length} translations, ${failed} problems`);
  process.exitCode = failed > 0 ? 1 : 0;
} else throw new Error('Read the usage at the top of scripts/translations.mjs');
