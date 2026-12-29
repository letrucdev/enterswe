import { defineConfig } from 'fumadocs-mdx/config';
import { remarkCodeSource } from './src/lib/remark-code-source';

export default defineConfig({
  mdxOptions: {
    // First, while the code still has the position of its `<include>` tag.
    remarkPlugins: (plugins) => [remarkCodeSource, ...plugins],
  },
});
