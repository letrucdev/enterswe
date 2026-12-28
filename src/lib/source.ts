import { lucideIconsPlugin } from 'fumadocs-core/source/plugins/lucide-icons';
import { llms, loader } from 'fumadocs-core/source';
import { blogPageSchema, getPosts } from './blog';
import { getNewsDays, newsFileSchema } from './news';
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
  docs: {
    schema: docsPageSchema,
    lastModified: true,
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: docsRoute,
  plugins: [lucideIconsPlugin()],
});

const blog = defineCollections({
  type: 'doc',
  dir: 'content/blog',
  schema: blogPageSchema,
});

const showDrafts = process.env.VERCEL_ENV !== 'production';
const blogFiles = blog.toFumadocsSource().files.filter((file) => file.type !== 'page' || showDrafts || !file.data.draft);

export const blogSource = loader({ files: blogFiles }, { baseUrl: blogRoute });
export const blogPosts = getPosts(blogSource.getPages());

export async function getPostText(url: string) {
  const page = blogSource.getPages().find((other) => other.url === url);
  return page ? page.data.getText('processed') : '';
}

// Data instead of MDX: the text comes from the web, so it must not be able to run code.
const news = defineCollections({
  type: 'meta',
  dir: 'content/news',
  files: ['*.yaml'],
  schema: newsFileSchema,
});

export const newsDays = getNewsDays(news.entries.map(({ info, items }) => ({ path: info.path, items })));

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
  // link to the files under `/llms.mdx`
  renderUrl: (item) => (/^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url),
});
