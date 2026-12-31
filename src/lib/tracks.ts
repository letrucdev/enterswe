import { localizePath, type Lang } from '@/lib/languages';
import type { TrackTexts } from '@/messages';
import {
  AppWindow, Atom, Bot, Boxes, Braces, BrainCircuit, CodeXml, Coffee, Cog, Container, Database, GitBranch, Hexagon, Layers, Leaf,
  ListChecks, Network, PanelsTopLeft, Puzzle, Route, Server, Shapes, Terminal, WholeWord, Workflow,
  type LucideIcon,
} from 'lucide-react';

interface TrackEntry {
  /** Its lessons are in `content/docs/<id>`, its texts in `src/messages`. */
  id: string;
  icon: LucideIcon;
  /** Versions the lessons are tested with, shown on the first page of the track. */
  stack?: readonly string[];
}

interface GroupEntry {
  /** Its page is `content/docs/(start)/<id>.mdx`, which has the same icon. */
  id: string;
  icon: LucideIcon;
  tracks: readonly TrackEntry[];
}

/** The only list of tracks: the menu, the home page, the roadmap and Ask AI all read it. */
const entries = [
  {
    id: 'foundations',
    icon: Layers,
    tracks: [
      { id: 'java', icon: Coffee, stack: ['Java 21'] },
      { id: 'javascript', icon: Braces, stack: ['Node.js 26', 'TypeScript 6'] },
      { id: 'linux', icon: Terminal },
      { id: 'network', icon: Network },
      { id: 'git', icon: GitBranch, stack: ['Git 2.56', 'GitLab 19.7'] },
      { id: 'sql', icon: Database },
    ],
  },
  {
    id: 'backend',
    icon: Server,
    tracks: [
      { id: 'spring-boot', icon: Leaf, stack: ['Spring Boot 4.2', 'Java 21'] },
      { id: 'nodejs', icon: Hexagon, stack: ['Node.js 26', 'TypeScript 6', 'Express 5', 'NestJS 12'] },
    ],
  },
  {
    id: 'frontend',
    icon: AppWindow,
    tracks: [
      { id: 'web', icon: CodeXml },
      { id: 'ui-libraries', icon: PanelsTopLeft },
      { id: 'react', icon: Atom },
      { id: 'angular', icon: Shapes },
    ],
  },
  {
    id: 'operations',
    icon: Cog,
    tracks: [
      { id: 'docker', icon: Container },
      { id: 'nginx', icon: Route },
      { id: 'ci-cd', icon: Workflow, stack: ['GitHub Actions', 'GitLab 19.7'] },
      { id: 'kubernetes', icon: Boxes },
    ],
  },
  {
    id: 'ai',
    icon: Bot,
    tracks: [
      { id: 'sdd', icon: ListChecks },
      { id: 'ai-agent', icon: Bot },
      { id: 'agent-skills', icon: Puzzle },
      { id: 'llm-apps', icon: BrainCircuit },
      { id: 'llm', icon: WholeWord },
    ],
  },
] as const satisfies GroupEntry[];

export type GroupId = (typeof entries)[number]['id'];
export type TrackId = (typeof entries)[number]['tracks'][number]['id'];

export const trackIds: TrackId[] = entries.flatMap((group) => group.tracks.map(({ id }) => id));

export interface Track extends TrackEntry {
  id: TrackId;
  title: string;
  summary: string;
  /** Missing while the track has no lessons in the language of the page. */
  href?: string;
}

export type OpenTrack = Track & { href: string };

export interface TrackGroup {
  id: GroupId;
  icon: LucideIcon;
  title: string;
  summary: string;
  href: string;
  tracks: Track[];
}

/** The tracks in one language. `openTracks` are the ones that have lessons in it. */
export function buildTrackGroups(lang: Lang, texts: TrackTexts, openTracks: readonly TrackId[]): TrackGroup[] {
  return entries.map((group) => ({
    ...group,
    ...texts.groups[group.id],
    href: localizePath(lang, `/docs/${group.id}`),
    tracks: group.tracks.map((track) => ({
      ...track,
      ...texts.tracks[track.id],
      href: openTracks.includes(track.id) ? localizePath(lang, `/docs/${track.id}`) : undefined,
    })),
  }));
}

export function isOpen(track: Track): track is OpenTrack {
  return track.href !== undefined;
}

export const getTracks = (groups: TrackGroup[]) => groups.flatMap((group) => group.tracks);

/** The lessons of a track, or its row on the page of its field while it has none. */
export function getTrackUrl(groups: TrackGroup[], track: Track) {
  if (isOpen(track)) return track.href;
  const group = groups.find(({ tracks }) => tracks.some(({ id }) => id === track.id));
  return `${group?.href}#${track.id}`;
}

/** Groups with at least one track to read, for the menus. */
export const getOpenGroups = (groups: TrackGroup[]) =>
  groups.map(({ id, title, tracks }) => ({ id, title, tracks: tracks.filter(isOpen) })).filter(({ tracks }) => tracks.length > 0);

export function isInTrack(track: OpenTrack, pathname: string) {
  return pathname === track.href || pathname.startsWith(`${track.href}/`);
}

export function findTrack(groups: TrackGroup[], pathname: string) {
  return getTracks(groups).filter(isOpen).find((track) => isInTrack(track, pathname));
}
