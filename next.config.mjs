import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // Links from the time when the site only had Spring Boot.
  redirects: () => [
    // The address before the site had its own domain.
    {
      source: '/:path*',
      has: [{ type: 'host', value: 'spring-training-opal.vercel.app' }],
      destination: 'https://www.enterswe.dev/:path*',
      permanent: true,
    },
    { source: '/docs/:level(fresher|junior|middle|senior)/:path*', destination: '/docs/spring-boot/:level/:path*', permanent: true },
    { source: '/docs/setup', destination: '/docs/spring-boot/setup', permanent: true },
  ],
};

export default withMDX(config);
