import {
  AppWindow, Atom, Bot, Boxes, Braces, BrainCircuit, CodeXml, Coffee, Cog, Container, Database, GitBranch, Hexagon, Layers, Leaf,
  ListChecks, Network, PanelsTopLeft, Puzzle, Route, Server, Shapes, Terminal, WholeWord, Workflow,
  type LucideIcon,
} from 'lucide-react';

export interface Track {
  id: string;
  title: string;
  icon: LucideIcon;
  summary: string;
  /** Missing while the track has no lessons yet. */
  href?: string;
  /** Versions the lessons are tested with. */
  stack?: string;
}

export type OpenTrack = Track & { href: string };

export interface TrackGroup {
  title: string;
  /** Its page in `content/docs/(start)`, which has the same icon. */
  href: string;
  icon: LucideIcon;
  summary: string;
  tracks: Track[];
}

/** The only list of tracks: the menu, the home page, the roadmap and Ask AI all read it. */
export const trackGroups: TrackGroup[] = [
  {
    title: 'Nền tảng',
    href: '/docs/foundations',
    icon: Layers,
    summary: 'Ngôn ngữ lập trình và công cụ mà framework nào cũng cần.',
    tracks: [
      {
        id: 'java',
        title: 'Java',
        icon: Coffee,
        summary: 'Sáu bài ôn lại Java căn bản trước khi học Spring Boot.',
        href: '/docs/java',
        stack: 'Java 21',
      },
      {
        id: 'javascript',
        title: 'JavaScript và TypeScript',
        icon: Braces,
        summary: 'Sáu bài ôn lại ngôn ngữ dùng cho Node.js và frontend.',
        href: '/docs/javascript',
        stack: 'Node.js 26, TypeScript 6',
      },
      { id: 'linux', title: 'Linux', icon: Terminal, summary: 'Dòng lệnh, tiến trình, quyền, systemd và cách tìm lỗi trên server.' },
      { id: 'network', title: 'Network', icon: Network, summary: 'DNS, TCP, TLS, HTTP và cách lần theo một kết nối hỏng.' },
      { id: 'git', title: 'Git', icon: GitBranch, summary: 'Commit, branch, rebase, review và cách lấy lại thứ đã mất.' },
      { id: 'sql', title: 'SQL', icon: Database, summary: 'Thiết kế bảng, index, transaction và đọc kế hoạch truy vấn.' },
    ],
  },
  {
    title: 'Backend',
    href: '/docs/backend',
    icon: Server,
    summary: 'Chọn một framework để đi từ Fresher tới Senior.',
    tracks: [
      {
        id: 'spring-boot',
        title: 'Spring Boot',
        icon: Leaf,
        summary: 'Bốn level, 44 bài học và bốn dự án, từ REST API đầu tiên tới tách service.',
        href: '/docs/spring-boot',
        stack: 'Spring Boot 4.2, Java 21',
      },
      {
        id: 'nodejs',
        title: 'Node.js',
        icon: Hexagon,
        summary: 'Express để hiểu phần lõi, NestJS cho ứng dụng lớn. Đã có level Fresher, Junior và Middle.',
        href: '/docs/nodejs',
        stack: 'Express 5, NestJS 12, Node.js 26',
      },
    ],
  },
  {
    title: 'Frontend',
    href: '/docs/frontend',
    icon: AppWindow,
    summary: 'Nền web và thư viện UI dùng lại được ở mọi framework.',
    tracks: [
      { id: 'web', title: 'Nền web', icon: CodeXml, summary: 'HTML, CSS, DOM và cách trình duyệt dựng trang.' },
      { id: 'ui-libraries', title: 'Thư viện UI', icon: PanelsTopLeft, summary: 'Tailwind CSS, thư viện component, theme và khả năng truy cập.' },
      { id: 'react', title: 'React và Next.js', icon: Atom, summary: 'Component, state, server component và ứng dụng Next.js.' },
      { id: 'angular', title: 'Angular', icon: Shapes, summary: 'Component, signal, dependency injection và form.' },
    ],
  },
  {
    title: 'Vận hành',
    href: '/docs/operations',
    icon: Cog,
    summary: 'Đưa ứng dụng lên server và giữ cho nó chạy.',
    tracks: [
      { id: 'docker', title: 'Docker', icon: Container, summary: 'Image, container, mạng, volume và Compose.' },
      { id: 'nginx', title: 'Nginx và reverse proxy', icon: Route, summary: 'Chuyển tiếp request, TLS, cân bằng tải, cache và giới hạn tốc độ.' },
      { id: 'ci-cd', title: 'CI/CD', icon: Workflow, summary: 'Tự động test, đóng gói, triển khai và quay lui.' },
      { id: 'kubernetes', title: 'Kubernetes', icon: Boxes, summary: 'Chạy, mở rộng và cập nhật ứng dụng trên nhiều máy.' },
    ],
  },
  {
    title: 'AI và quy trình',
    href: '/docs/ai',
    icon: Bot,
    summary: 'Đi từ yêu cầu tới code đúng, có AI làm cùng.',
    tracks: [
      { id: 'sdd', title: 'Spec Driven Development', icon: ListChecks, summary: 'Viết đặc tả trước, rồi kế hoạch, task, test và code.', href: '/docs/sdd' },
      { id: 'ai-agent', title: 'AI Agent trong phát triển', icon: Bot, summary: 'Giao việc cho agent từ yêu cầu, kế hoạch tới code, review và test.', href: '/docs/ai-agent' },
      { id: 'agent-skills', title: 'Agent Skills', icon: Puzzle, summary: 'Skill là gì, cách viết, kiểm thử và các skill dùng hằng ngày.', href: '/docs/agent-skills' },
      { id: 'llm-apps', title: 'Ứng dụng với LLM', icon: BrainCircuit, summary: 'Gọi API, tool, RAG, đánh giá chất lượng và chi phí.' },
      { id: 'llm', title: 'Nền tảng LLM', icon: WholeWord, summary: 'Token, context, prompt và giới hạn của model.' },
    ],
  },
];

export function isOpen(track: Track): track is OpenTrack {
  return track.href !== undefined;
}

/** The lessons of a track, or its row on the page of its field while it has none. */
export function getTrackUrl(track: Track) {
  if (isOpen(track)) return track.href;
  const group = trackGroups.find(({ tracks }) => tracks.some(({ id }) => id === track.id));
  return `${group?.href}#${track.id}`;
}

export const allTracks = trackGroups.flatMap((group) => group.tracks);

/** Groups with at least one track to read, for the menus. */
export const openGroups = trackGroups
  .map((group) => ({ title: group.title, tracks: group.tracks.filter(isOpen) }))
  .filter((group) => group.tracks.length > 0);

export function isInTrack(track: OpenTrack, pathname: string) {
  return pathname === track.href || pathname.startsWith(`${track.href}/`);
}

export function findTrack(pathname: string) {
  return allTracks.filter(isOpen).find((track) => isInTrack(track, pathname));
}
