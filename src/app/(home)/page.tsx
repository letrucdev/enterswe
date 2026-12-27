import { LinkCell, LinkGrid } from '@/components/lesson';
import { appDescription } from '@/lib/shared';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-16 md:py-24">
      <h1 className="max-w-2xl text-3xl font-semibold text-balance md:text-4xl">Học Spring Boot bằng cách làm theo đặc tả</h1>
      <p className="mt-4 max-w-2xl text-fd-muted-foreground">
        {appDescription} Mỗi bài có diagram, code đã được test, bài thực hành và lời giải.
      </p>
      <div className="mt-8 flex flex-wrap gap-3 font-mono text-xs uppercase">
        <Link href="/docs" className="flex h-11 items-center bg-fd-primary px-5 text-fd-primary-foreground transition-opacity hover:opacity-85">
          Bắt đầu học
        </Link>
        <Link href="/docs/fresher/project" className="flex h-11 items-center border px-5 transition-colors hover:bg-fd-accent">
          Xem dự án Fresher
        </Link>
      </div>
      <div className="mt-12">
        <LinkGrid>
          <LinkCell href="/docs/fresher" title="Fresher">REST API có validation, database, transaction và test.</LinkCell>
          <LinkCell href="/docs/junior" title="Junior">Mười một bài học về đăng nhập, phân quyền, truy vấn, CI, và dự án đặt lịch khám.</LinkCell>
          <LinkCell href="/docs/middle" title="Middle">Cache, message và hệ thống đo được. Mới có đề cương.</LinkCell>
          <LinkCell href="/docs/senior" title="Senior">Kiến trúc và vận hành nhiều service. Mới có đề cương.</LinkCell>
        </LinkGrid>
      </div>
    </main>
  );
}
