import { CharacterField } from '@/components/home/character-field';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { FeatureDemo } from '@/components/home/feature-demo';
import { LatestPosts } from '@/components/home/latest-posts';
import { LessonSteps } from '@/components/home/lesson-steps';
import { TrackGrid } from '@/components/home/track-grid';
import { cn } from '@/lib/cn';
import Link from 'next/link';

export default function HomePage() {
  return (
    <>
      <section className="border-b">
        <div className={cn(COLUMN, COLUMN_PADDING, 'relative isolate py-16 md:py-28')}>
          <CharacterField className="-z-10" />
          <h1 className="mx-auto max-w-4xl text-center text-4xl leading-tight font-semibold tracking-tight text-balance md:text-6xl md:leading-[1.1]">
            Học software engineering theo từng mảng
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-center lg:max-w-2xl text-pretty text-fd-muted-foreground md:text-lg">
            Từ nền tảng, backend, frontend tới vận hành và AI. Học qua diagram, code đã được test, bài thực hành và lời giải.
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
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">Chọn một mảng để xem nội dung và thứ tự nên học. Phần chữ mờ đang được soạn.</p>
        <TrackGrid />

        <h2 className="mt-24 text-3xl font-semibold tracking-tight md:text-4xl">Cách học một bài</h2>
        <p className="mt-3 mb-6 max-w-2xl text-fd-muted-foreground">
          Bài học của các mảng kỹ thuật đi qua sáu phần theo cùng một thứ tự.{' '}
          <Link href="/docs/how-to-learn" className="text-fd-foreground underline underline-offset-4">Đọc trang Cách học</Link>
        </p>
        <LessonSteps />

        <LatestPosts />
      </div>
    </>
  );
}
