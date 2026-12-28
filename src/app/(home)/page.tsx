import { BackgroundRippleEffect } from '@/components/aceternity/background-ripple-effect';
import { COLUMN, COLUMN_PADDING } from '@/components/home/column';
import { LevelTimeline } from '@/components/home/level-timeline';
import { RequestDemo } from '@/components/home/request-demo';
import { TrackGrid } from '@/components/home/track-grid';
import { cn } from '@/lib/cn';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="relative w-full">
      <div aria-hidden className={cn(COLUMN, 'pointer-events-none absolute inset-0 border-x')} />
      <section className="border-b">
        {/* The ratio keeps the cells whole: 8 rows of 6, 12 or 18. Clicks beside the text reach the cells behind it. */}
        <div
          className={cn(
            COLUMN,
            COLUMN_PADDING,
            'pointer-events-none relative isolate flex aspect-[6/8] flex-col justify-center py-10 *:pointer-events-auto md:aspect-[12/8] lg:aspect-[18/8]',
          )}
        >
          <BackgroundRippleEffect className="-z-10 mask-[radial-gradient(ellipse_60%_65%_at_center,rgb(0_0_0/0.1)_45%,#000)]" />
          <h1 className="mx-auto max-w-4xl text-center text-4xl leading-tight font-semibold tracking-tight text-balance md:text-6xl md:leading-[1.1]">
            Học backend theo từng mảng, từ nền tảng tới vận hành
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-center text-pretty text-fd-muted-foreground md:text-lg">
            Hiểu một request đi qua những đâu, rồi học kỹ từng chặng. Mỗi bài có diagram, code đã được test, bài thực hành và lời giải.
          </p>
          <div className="mx-auto mt-8 flex w-fit flex-wrap justify-center gap-3 text-sm font-medium">
            <Link href="/docs" className="flex h-11 items-center bg-fd-primary px-5 text-fd-primary-foreground transition-opacity hover:opacity-85">
              Xem lộ trình
            </Link>
            <Link href="/docs/spring-boot" className="flex h-11 items-center border bg-fd-background px-5 transition-colors hover:bg-fd-accent">
              Học Spring Boot
            </Link>
          </div>
        </div>
        <div className="border-t"><div className={cn(COLUMN, 'px-px')}><RequestDemo /></div></div>
      </section>

      <div className={cn(COLUMN, COLUMN_PADDING, 'relative pb-20')}>
        <h2 className="mt-16 text-3xl font-semibold tracking-tight md:text-4xl">Các mảng</h2>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">Mỗi mảng có mục lục riêng. Mảng đang soạn sẽ mở khi đã có đủ bài.</p>
        <TrackGrid />

        <h2 className="mt-24 text-3xl font-semibold tracking-tight md:text-4xl">Bốn level của Spring Boot</h2>
        <p className="mt-3 mb-6 max-w-2xl text-fd-muted-foreground">
          Mỗi level kết thúc bằng một dự án có đủ đặc tả, diagram và source mẫu để đối chiếu.
        </p>
        <LevelTimeline />
      </div>
    </main>
  );
}
