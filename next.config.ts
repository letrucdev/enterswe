import { createMDX } from 'fumadocs-mdx/next';
import type { NextConfig } from 'next';
import { defaultLanguage } from './src/lib/languages';

const withMDX = createMDX();

/** The first segments of the routes in `src/app/[lang]`. */
const LOCALIZED = ['docs', 'blog', 'news', 'og', 'api', 'llms.mdx'];

const config: NextConfig = {
  reactStrictMode: true,
  redirects: async () => [
    // The address before the site had its own domain.
    {
      source: '/:path*',
      has: [{ type: 'host', value: 'spring-training-opal.vercel.app' }],
      destination: 'https://www.enterswe.dev/:path*',
      permanent: true,
    },
    // Links from the time when the site only had Spring Boot.
    { source: '/docs/:level(fresher|junior|middle|senior)/:path*', destination: '/docs/spring-boot/:level/:path*', permanent: true },
    { source: '/docs/setup', destination: '/docs/spring-boot/setup', permanent: true },
    // One URL for each page. Never permanent: browsers would keep it after the default language changes.
    { source: `/${defaultLanguage}/:path*`, destination: '/:path*', permanent: false },
  ],
  // Every page lives under `[lang]`, and the default language does not show it.
  rewrites: async () => [
    { source: '/', destination: `/${defaultLanguage}` },
    { source: '/:file(llms.txt|llms-full.txt)', destination: `/${defaultLanguage}/:file` },
    ...LOCALIZED.map((segment) => ({ source: `/${segment}/:path*`, destination: `/${defaultLanguage}/${segment}/:path*` })),
  ],
};

export default withMDX(config);
