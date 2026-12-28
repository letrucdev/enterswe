import {
  Boxes, Container, Database, GitBranch, Hexagon, Leaf, ListChecks, Network, Route, Terminal, Workflow,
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
  summary: string;
  tracks: Track[];
}

/** The only list of tracks: the menu, the home page, the roadmap and Ask AI all read it. */
export const trackGroups: TrackGroup[] = [
  {
    title: 'Nền tảng',
    summary: 'Dùng ở mọi ngôn ngữ và mọi framework.',
    tracks: [
      { id: 'linux', title: 'Linux', icon: Terminal, summary: 'Dòng lệnh, tiến trình, quyền, systemd và cách tìm lỗi trên server.' },
      { id: 'network', title: 'Network', icon: Network, summary: 'DNS, TCP, TLS, HTTP và cách lần theo một kết nối hỏng.' },
      { id: 'git', title: 'Git', icon: GitBranch, summary: 'Commit, branch, rebase, review và cách lấy lại thứ đã mất.' },
      { id: 'sql', title: 'SQL', icon: Database, summary: 'Thiết kế bảng, index, transaction và đọc kế hoạch truy vấn.' },
    ],
  },
  {
    title: 'Framework',
    summary: 'Chọn một để đi từ Fresher tới Senior.',
    tracks: [
      {
        id: 'spring-boot',
        title: 'Spring Boot',
        icon: Leaf,
        summary: 'Bốn level, 44 bài học và bốn dự án, từ REST API đầu tiên tới tách service.',
        href: '/docs/spring-boot',
        stack: 'Spring Boot 4.2, Java 21',
      },
      { id: 'nodejs', title: 'Node.js', icon: Hexagon, summary: 'Express để hiểu phần lõi, NestJS cho ứng dụng lớn.' },
    ],
  },
  {
    title: 'Vận hành',
    summary: 'Đưa ứng dụng lên server và giữ cho nó chạy.',
    tracks: [
      { id: 'docker', title: 'Docker', icon: Container, summary: 'Image, container, mạng, volume và Compose.' },
      { id: 'nginx', title: 'Nginx và reverse proxy', icon: Route, summary: 'Chuyển tiếp request, TLS, cân bằng tải, cache và giới hạn tốc độ.' },
      { id: 'ci-cd', title: 'CI/CD', icon: Workflow, summary: 'Tự động test, đóng gói, triển khai và quay lui.' },
      { id: 'kubernetes', title: 'Kubernetes', icon: Boxes, summary: 'Chạy, mở rộng và cập nhật ứng dụng trên nhiều máy.' },
    ],
  },
  {
    title: 'Quy trình',
    summary: 'Cách đi từ yêu cầu tới code đúng.',
    tracks: [
      { id: 'sdd', title: 'Spec Driven Development', icon: ListChecks, summary: 'Viết đặc tả trước, rồi kế hoạch, task, test và code.', href: '/docs/sdd' },
    ],
  },
];

export function isOpen(track: Track): track is OpenTrack {
  return track.href !== undefined;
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
