import { Timeline } from '@/components/aceternity/timeline';
import { Mountain, Sprout, TreeDeciduous, Trees, type LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface Level {
  id: string;
  title: string;
  icon: LucideIcon;
  lessons: number;
  summary: string;
  topics: string[];
  project: { title: string; summary: string };
}

const LEVELS: Level[] = [
  {
    id: 'fresher',
    title: 'Fresher',
    icon: Sprout,
    lessons: 9,
    summary: 'Từ Java cơ bản tới một REST API có database, transaction và test.',
    topics: ['Dependency Injection', 'REST API', 'JPA', 'Transaction', 'Kiểm thử'],
    project: { title: 'Mượn trả sách', summary: 'REST API có validation, database, transaction và test.' },
  },
  {
    id: 'junior',
    title: 'Junior',
    icon: TreeDeciduous,
    lessons: 11,
    summary: 'Đưa một API chạy được trên máy thành một API dám cho người khác dùng.',
    topics: ['Spring Security', 'JWT', 'Phân quyền', 'Testcontainers', 'Docker và CI'],
    project: { title: 'Đặt lịch khám', summary: 'Đăng nhập, phân quyền, nhắc lịch và CI.' },
  },
  {
    id: 'middle',
    title: 'Middle',
    icon: Trees,
    lessons: 12,
    summary: 'Hệ thống chịu tải, giao tiếp bằng message và đo được khi có sự cố.',
    topics: ['OIDC', 'Redis', 'Kafka', 'Outbox', 'Observability', 'Kiểm thử tải'],
    project: { title: 'Bán vé sự kiện', summary: 'Cache, message và chống bán trùng khi có tải.' },
  },
  {
    id: 'senior',
    title: 'Senior',
    icon: Mountain,
    lessons: 12,
    summary: 'Ra quyết định kiến trúc, tách và vận hành nhiều service, dẫn dắt kỹ thuật.',
    topics: ['Saga', 'Event sourcing', 'gRPC', 'Kubernetes', 'SLO', 'JVM'],
    project: { title: 'Nền tảng giao hàng', summary: 'Tách ứng dụng cũ thành nhiều service mà không dừng hệ thống.' },
  },
];

function LevelContent({ level }: { level: Level }) {
  const href = `/docs/spring-boot/${level.id}`;
  return (
    <div className="min-w-0">
      <p className="text-lg text-pretty">{level.summary}</p>
      <ul className="mt-4 flex flex-wrap gap-2 font-mono text-xs text-fd-muted-foreground">
        {level.topics.map((topic) => <li key={topic} className="border px-2 py-1">{topic}</li>)}
      </ul>
      <div className="mt-6 grid border-s border-t sm:grid-cols-2">
        <Link href={href} className="border-e border-b p-5 transition-colors hover:bg-fd-accent">
          <span className="block font-medium">{level.lessons} bài học</span>
          <span className="mt-1.5 block text-sm text-fd-muted-foreground">Diagram, code đã được test và bài thực hành.</span>
        </Link>
        <Link href={`${href}/project`} className="border-e border-b p-5 transition-colors hover:bg-fd-accent">
          <span className="block font-medium">Dự án {level.project.title}</span>
          <span className="mt-1.5 block text-sm text-fd-muted-foreground">{level.project.summary}</span>
        </Link>
      </div>
    </div>
  );
}

export function LevelTimeline() {
  return (
    <Timeline
      entries={LEVELS.map((level) => ({
        title: level.title,
        icon: <level.icon aria-hidden />,
        content: <LevelContent level={level} />,
      }))}
    />
  );
}
