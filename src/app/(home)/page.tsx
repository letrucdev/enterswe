import { RequestDemo } from '@/components/home/request-demo';
import { LinkCell, LinkGrid } from '@/components/lesson';
import { Roadmap } from '@/components/roadmap';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 md:py-20">
      <h1 className="max-w-3xl text-3xl font-semibold text-balance md:text-4xl">Học backend theo từng mảng, từ nền tảng tới vận hành</h1>
      <p className="mt-4 max-w-2xl text-fd-muted-foreground">
        Hiểu một request đi qua những đâu, rồi học kỹ từng chặng. Mỗi bài có diagram, code đã được test, bài thực hành và lời giải.
      </p>
      <div className="mt-8 flex flex-wrap gap-3 font-mono text-xs uppercase">
        <Link href="/docs" className="flex h-11 items-center bg-fd-primary px-5 text-fd-primary-foreground transition-opacity hover:opacity-85">
          Xem lộ trình
        </Link>
        <Link href="/docs/spring-boot" className="flex h-11 items-center border px-5 transition-colors hover:bg-fd-accent">
          Học Spring Boot
        </Link>
      </div>
      <div className="mt-12"><RequestDemo /></div>

      <h2 className="mt-20 text-2xl font-semibold">Các mảng</h2>
      <p className="mt-2 max-w-2xl text-fd-muted-foreground">Mỗi mảng có mục lục riêng. Mảng đang soạn sẽ mở khi đã có đủ bài.</p>
      <Roadmap reveal />

      <h2 className="mt-20 text-2xl font-semibold">Dự án để tự làm</h2>
      <p className="mt-2 max-w-2xl text-fd-muted-foreground">
        Mỗi level của Spring Boot kết thúc bằng một dự án có đủ đặc tả, diagram và source mẫu để đối chiếu.
      </p>
      <LinkGrid>
        <LinkCell href="/docs/spring-boot/fresher/project" title="Mượn trả sách">Fresher: REST API có validation, database, transaction và test.</LinkCell>
        <LinkCell href="/docs/spring-boot/junior/project" title="Đặt lịch khám">Junior: đăng nhập, phân quyền, nhắc lịch và CI.</LinkCell>
        <LinkCell href="/docs/spring-boot/middle/project" title="Bán vé sự kiện">Middle: cache, message và chống bán trùng khi có tải.</LinkCell>
        <LinkCell href="/docs/spring-boot/senior/project" title="Nền tảng giao hàng">Senior: tách ứng dụng cũ thành nhiều service mà không dừng hệ thống.</LinkCell>
      </LinkGrid>
    </main>
  );
}
