import { findSite, type Site } from '@/lib/site';
import { notFound } from 'next/navigation';
import { lang } from 'next/root-params';

/** The site in the language of the URL. For Server Components, Route Handlers read `params` instead. */
export async function getCurrentSite(): Promise<Site> {
  return findSite(await lang()) ?? notFound();
}
