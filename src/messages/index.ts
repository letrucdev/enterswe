import type { Lang } from '@/lib/languages';
import type { NewsTopic } from '@/lib/news';
import type { GroupId, TrackId } from '@/lib/tracks';
import { en } from './en';
import { vi } from './vi';

interface Named {
  title: string;
  summary: string;
}

interface Step {
  title: string;
  text: string;
}

export interface TrackTexts {
  groups: Record<GroupId, Named>;
  tracks: Record<TrackId, Named>;
}

/** Sent to the browser, so plain texts only. `format` fills the names in braces. */
export interface ClientMessages {
  roadmap: string;
  blog: string;
  news: string;
  search: string;
  mainNavigation: string;
  changeTheme: string;
  contents: string;
  contentsOf: string;
  closeContents: string;
  changeTrack: string;
  changeLanguage: string;
  notInLanguage: string;
  close: string;
  diagram: string;
  enlargeDiagram: string;
  chatSuggestions: string[];
  stocks: { label: string; note: string; play: string; stop: string };
  quiz: Record<
    | 'heading' | 'intro' | 'chooseOne' | 'chooseMany' | 'check' | 'reveal' | 'correct' | 'correctOption' | 'revealed' | 'wrong' | 'missing'
    | 'failed' | 'score' | 'restart',
    string
  >;
  demo: {
    title: string;
    label: string;
    replay: string;
    stop: string;
    resume: string;
    specLog: string;
    stops: Record<'spec' | 'git' | 'api' | 'ui' | 'ci', Step>;
  };
}

type Counted = (count: number) => string;
type Filled = (value: string) => string;

/** Every language has all of these, or the types do not pass. */
export interface Messages {
  fumadocs: Record<string, string>;
  tracks: TrackTexts;
  client: ClientMessages;
  site: { description: string; homeTitle: string; homeDescription: string; imageAlt: string; imageLines: string[] };
  home: {
    heading: string;
    intro: string;
    openRoadmap: string;
    howToLearn: string;
    tracks: string;
    tracksIntro: string;
    latestPosts: string;
    allPosts: string;
    steps: { heading: string; intro: string; link: string } & Record<'theory' | 'mechanism' | 'code' | 'exercise' | 'hint' | 'solution', Step>;
  };
  footer: { start: string; follow: string; feed: string; source: string; writtenBy: string };
  lesson: {
    hint: string;
    solution: string;
    advanced: Filled;
    openOnGithub: string;
    lessons: Counted;
    project: Filled;
    trackOpen: string;
    trackPlanned: string;
    testedWith: string;
    reportTranslation: string;
  };
  skills: { readFrom: string; readOn: Filled; onRequest: string; automatic: string; lines: Counted; references: Counted; scripts: Counted };
  blog: {
    title: string;
    description: string;
    follow: string;
    empty: string;
    tagTitle: Filled;
    tagDescription: Filled;
    all: string;
    inThisPost: string;
    draft: string;
    filterByTag: string;
    searchHint: string;
    found: Counted;
    series: Filled;
    learnNext: string;
    otherPosts: string;
    older: string;
    newer: string;
    feedTitle: Filled;
    feedDescription: Filled;
  };
  news: {
    title: string;
    description: string;
    credit: Filled;
    empty: string;
    all: string;
    searchHint: string;
    filterByTopic: string;
    results: string;
    found: Counted;
    earlier: string;
    dayTitle: Filled;
    dayMetaTitle: Filled;
    andOthers: (title: string, count: number) => string;
    sources: string;
    topics: Record<NewsTopic, string>;
  };
  filter: {
    all: string;
    from: string;
    to: string;
    submit: string;
    period: string;
    lastDays: Counted;
    thisYear: string;
    clear: string;
    pages: string;
    page: Counted;
    previous: string;
    next: string;
  };
  chat: { locked: string; notConfigured: string; notValid: string; tooLong: string };
}

export const messages: Record<Lang, Messages> = { vi, en };
