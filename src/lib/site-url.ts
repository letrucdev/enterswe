/** Vercel sets the production host at build time: https://vercel.com/docs/environment-variables/system-environment-variables */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = host ? `https://${host}` : 'http://localhost:3000';

export const absoluteUrl = (path: string) => new URL(path, siteUrl).href;
