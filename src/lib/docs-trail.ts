import { docsRoute } from '@/lib/shared';
import { source } from '@/lib/source';
import { findTrack } from '@/lib/tracks';
import { getBreadcrumbItems } from 'fumadocs-core/breadcrumb';

export interface TrailItem {
  name: string;
  url?: string;
}

/** The pages above a page: its track, its level and its project. Empty for the first page of a track. */
export function getDocsTrail(url: string): TrailItem[] {
  const track = findTrack(url);
  if (!track || track.href === url) return [];
  const folders = getBreadcrumbItems(url, source.getPageTree()).map((item) => ({ name: String(item.name), url: item.url }));
  return [{ name: track.title, url: track.href }, ...folders];
}

/** Projects have pages with the same names, so the title says which project. The level is left out to keep it short. */
export function getDocsTitle(title: string, trail: TrailItem[]) {
  const [track, , ...projects] = trail;
  return [title, ...projects.map(({ name }) => name), track?.name].filter(Boolean).join(' - ');
}

export const docsHome: TrailItem = { name: 'Lộ trình', url: docsRoute };
