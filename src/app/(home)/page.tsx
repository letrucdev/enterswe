import { LayoutTextFlip } from '@/components/aceternity/layout-text-flip';
import { Spotlight } from '@/components/aceternity/spotlight-new';
import { CharacterField } from '@/components/home/character-field';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { FeatureDemo } from '@/components/home/feature-demo';
import { LatestPosts } from '@/components/home/latest-posts';
import { LessonSteps } from '@/components/home/lesson-steps';
import { TrackGrid } from '@/components/home/track-grid';
import { JsonLd } from '@/components/json-ld';
import { cn } from '@/lib/cn';
import { createMetadata } from '@/lib/metadata';
import { appDescription, appName, homeSeoDescription, homeSeoTitle, logoRoute, repositoryUrl } from '@/lib/shared';
import { absoluteUrl, siteUrl } from '@/lib/site-url';
import type { Metadata } from 'next';
import Link from 'next/link';

/** The name of the subject, then the fields of the site. Capitalised like the names of the tracks. */
const SUBJECTS = ['Software Engineering', 'Backend Engineering', 'Frontend Engineering', 'DevOps', 'AI Agent'];

export const metadata: Metadata = {
  ...createMetadata({ title: homeSeoTitle, description: homeSeoDescription, path: '/' }),
  title: { absolute: homeSeoTitle },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={{ '@type': 'WebSite', name: appName, url: siteUrl, description: appDescription, inLanguage: 'vi' }} />
      <JsonLd data={{ '@type': 'Organization', name: appName, url: siteUrl, description: appDescription, logo: absoluteUrl(logoRoute), sameAs: [repositoryUrl] }} />
      <section className="border-b">
        <div className={cn(COLUMN, COLUMN_PADDING, 'relative isolate py-16 md:py-28')}>
          <CharacterField className="-z-10" />
          <Spotlight className="-z-10" />
          <h1 className="text-center text-[clamp(1.5rem,8vw,2.25rem)] leading-tight font-semibold tracking-tight md:text-6xl md:leading-[1.15]">
            Bước vào thế giới <span className="sr-only">{SUBJECTS[0]}</span>
            <span className="mt-2 block md:mt-3"><LayoutTextFlip words={SUBJECTS} /></span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-center lg:max-w-2xl text-balance text-fd-muted-foreground md:text-lg">
            Từ nền tảng, backend, frontend tới vận hành và AI. Nhìn thấu từng cơ chế qua diagram, chạm tay vào code đã được test, rồi tự mình chinh phục bài thực hành.
          </p>
          <div className="mx-auto mt-8 flex w-fit flex-wrap justify-center gap-3 text-sm font-medium">
            <Link href="/docs" className="flex h-11 items-center bg-fd-primary px-5 text-fd-primary-foreground transition-opacity hover:opacity-85">
              Xem lộ trình
            </Link>
            <Link href="/docs/how-to-learn" className="flex h-11 items-center border bg-fd-background px-5 transition-colors hover:bg-fd-accent">
              Cách học
            </Link>
          </div>
        </div>
        <div className="border-t"><div className={cn(COLUMN, 'px-px')}><FeatureDemo /></div></div>
      </section>

      <div className={cn(COLUMN, COLUMN_PADDING, 'relative pb-20')}>
        <h2 className="mt-16 text-3xl font-semibold tracking-tight md:text-4xl">Các mảng</h2>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">Chọn một mảng để xem nội dung và thứ tự nên học.</p>
        <TrackGrid />

        <LessonSteps />

        <LatestPosts />
      </div>
    </>
  );
}
