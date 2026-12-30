import { lucideIconsPlugin } from 'fumadocs-core/source/plugins/lucide-icons';
import { llms, loader } from 'fumadocs-core/source';
import { blogPageSchema, getPosts } from './blog';
import { localizePath, openLanguages, sourceLanguage, splitPath, type Lang } from './languages';
import { getNewsDays, newsFileSchema } from './news';
import { getQuizzes, quizFileSchema, translatedQuizFileSchema } from './quiz';
import { blogRoute, docsRoute } from './shared';
import { defineCollections, defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

const docsPageSchema = pageSchema.extend({
  /** The title in search results and shared links, when readers search with other words than the menu uses. */
  seoTitle: z.string().optional(),
});

const docs = defineDocs({
  dir: 'content/docs',
  docs: { schema: docsPageSchema, lastModified: true },
  meta: { schema: metaSchema },
});

const blog = defineCollections({ type: 'doc', dir: 'content/blog', schema: blogPageSchema });

// Data instead of MDX: the text comes from the web, so it must not be able to run code.
const news = defineCollections({ type: 'meta', dir: 'content/news', files: ['*.yaml'], schema: newsFileSchema });

// Data instead of MDX: a page also becomes Markdown, search results and `llms.txt`, and none of them may show an answer.
const quizzes = defineCollections({ type: 'meta', dir: 'content/quizzes', files: ['**/*.yaml'], schema: quizFileSchema });

// A translation has the same path as its source file, below `content/translations/<language>`.
const translatedDocs = defineCollections({
  type: 'doc',
  dir: 'content/translations',
  files: ['*/docs/**/*.mdx'],
  schema: docsPageSchema,
  lastModified: true,
});
const translatedMeta = defineCollections({ type: 'meta', dir: 'content/translations', files: ['*/docs/**/meta.json'], schema: metaSchema });
const translatedBlog = defineCollections({ type: 'doc', dir: 'content/translations', files: ['*/blog/**/*.mdx'], schema: blogPageSchema });
const translatedNews = defineCollections({ type: 'meta', dir: 'content/translations', files: ['*/news/*.yaml'], schema: newsFileSchema });
const translatedQuizzes = defineCollections({
  type: 'meta',
  dir: 'content/translations',
  files: ['*/quizzes/**/*.yaml'],
  schema: translatedQuizFileSchema,
});

/** The files of one language, with the paths of their sources. */
function inLanguage<File extends { path: string }>(files: File[], lang: Lang, section: 'docs' | 'blog' | 'news' | 'quizzes'): File[] {
  const folder = `${lang}/${section}/`;
  return files.filter(({ path }) => path.startsWith(folder)).map((file) => ({ ...file, path: file.path.slice(folder.length) }));
}

type DocsFile = ReturnType<typeof docs.toFumadocsSource>['files'][number];

function getDocsFiles(lang: Lang): DocsFile[] {
  if (lang === sourceLanguage) return docs.toFumadocsSource().files;
  const metas = translatedMeta.entries.map((data) => ({ type: 'meta', path: data.info.path, absolutePath: data.info.fullPath, data }) satisfies DocsFile);
  const pages = translatedDocs.toFumadocsSource().files.filter((file) => file.type === 'page');
  return inLanguage<DocsFile>([...pages, ...metas], lang, 'docs');
}

/** Menus link to pages of other tracks without a language, such as `[Java](/docs/java)`. */
function localizeMenuLinks(files: DocsFile[], lang: Lang): DocsFile[] {
  const urls = new Set(files.filter(({ type }) => type === 'page').map(({ path }) => `${docsRoute}/${path.replace(/(\/index)?\.mdx$/, '')}`));
  return files.map((file) => {
    if (file.type !== 'meta' || !file.data.pages) return file;
    const pages = file.data.pages.map((item) =>
      item.replace(/\]\((\/docs\/[^)]+)\)$/, (_, path: string) => `](${localizePath(urls.has(path) ? lang : sourceLanguage, path)})`),
    );
    return { ...file, data: { ...file.data, pages } };
  });
}

const showDrafts = process.env.VERCEL_ENV !== 'production';

function getBlogFiles(lang: Lang) {
  const files = lang === sourceLanguage ? blog.toFumadocsSource().files : inLanguage(translatedBlog.toFumadocsSource().files, lang, 'blog');
  return files.filter((file) => file.type !== 'page' || showDrafts || !file.data.draft);
}

function getNewsFiles(lang: Lang) {
  const entries = lang === sourceLanguage ? news.entries : translatedNews.entries;
  const files = entries.map(({ info, items }) => ({ path: info.path, items }));
  return lang === sourceLanguage ? files : inLanguage(files, lang, 'news');
}

const sourceQuizFiles = quizzes.entries.map(({ info, questions }) => ({ path: info.path, questions }));

function getQuizFiles(lang: Lang) {
  if (lang === sourceLanguage) return sourceQuizFiles;
  return inLanguage(translatedQuizzes.entries.map(({ info, questions }) => ({ path: info.path, questions })), lang, 'quizzes');
}

// One loader for each language: the menu, the search index and llms.txt then only hold what exists in it.
function createContent(lang: Lang) {
  // See https://fumadocs.dev/docs/headless/source-api for more info
  const source = loader({ files: localizeMenuLinks(getDocsFiles(lang), lang) }, { baseUrl: localizePath(lang, docsRoute), plugins: [lucideIconsPlugin()] });
  const blogSource = loader({ files: getBlogFiles(lang) }, { baseUrl: localizePath(lang, blogRoute) });

  return {
    source,
    blogSource,
    blogPosts: getPosts(lang, blogSource.getPages()),
    newsDays: getNewsDays(lang, getNewsFiles(lang)),
    quizzes: getQuizzes(lang, getQuizFiles(lang), sourceQuizFiles),
    docsLlms: llms(source, {
      renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
      // link to the files under `/llms.mdx`
      renderUrl: (item) => {
        if (!/^\/.*\.(md|txt)$/.test(item.url)) return item.url;
        const { path } = splitPath(item.url);
        return localizePath(lang, `/llms.mdx${path}`);
      },
    }),
  };
}

export type Content = ReturnType<typeof createContent>;

export const contents = new Map<Lang, Content>(openLanguages.map((lang) => [lang, createContent(lang)]));
