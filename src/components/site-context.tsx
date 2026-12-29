'use client';
import { localizePath, type Lang } from '@/lib/languages';
import { buildTrackGroups, getOpenGroups, type OpenTrack, type TrackGroup, type TrackId } from '@/lib/tracks';
import type { ClientMessages, TrackTexts } from '@/messages';
import { createContext, use, useMemo, type ReactNode } from 'react';

export interface ClientSiteData {
  lang: Lang;
  t: ClientMessages;
  tracks: TrackTexts;
  openTracks: TrackId[];
  /** Languages that readers can change to, with this one. */
  openLanguages: Lang[];
  /** For each other language, the pages of this one that it does not have. */
  missing: Partial<Record<Lang, string[]>>;
}

interface ClientSite extends Omit<ClientSiteData, 'tracks' | 'openTracks'> {
  groups: TrackGroup[];
  openGroups: { id: string; title: string; tracks: OpenTrack[] }[];
  href: (path: string) => string;
}

const SiteContext = createContext<ClientSite | undefined>(undefined);

export function SiteProvider({ data, children }: { data: ClientSiteData; children: ReactNode }) {
  const site = useMemo(() => {
    const { tracks, openTracks, ...rest } = data;
    const groups = buildTrackGroups(data.lang, tracks, openTracks);
    return { ...rest, groups, openGroups: getOpenGroups(groups), href: (path: string) => localizePath(data.lang, path) };
  }, [data]);
  return <SiteContext value={site}>{children}</SiteContext>;
}

/** The site in the language of the page, for Client Components. */
export function useSite() {
  const site = use(SiteContext);
  if (!site) throw new Error('useSite needs a SiteProvider');
  return site;
}

/** Fills the names in braces of a text. */
export const format = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, name: string) => values[name]);
