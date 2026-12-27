import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  output: 'export',
  reactStrictMode: true,
  // GitHub Pages serves the site under "/spring-training". Empty at the root of a domain.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  // One folder with an index.html per page. Otherwise "docs.html" and the folder "docs" compete for "/docs".
  trailingSlash: true,
};

export default withMDX(config);
