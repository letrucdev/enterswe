/** Not VERCEL_PROJECT_PRODUCTION_URL: it gives the shortest domain, and enterswe.dev redirects to www. */
const PRODUCTION_URL = 'https://www.enterswe.dev';

export const siteUrl = process.env.VERCEL ? PRODUCTION_URL : 'http://localhost:3000';

export const absoluteUrl = (path: string) => new URL(path, siteUrl).href;
