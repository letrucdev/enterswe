import { Timeline, type TimelineEntry } from '@/components/aceternity/timeline';

/** The same six parts as the table in `content/docs/(start)/how-to-learn.mdx`. */
const PARTS = [
  { title: 'Lý thuyết', given: 'Khái niệm và lý do nó tồn tại.', todo: 'Bạn nói lại được bằng lời của mình.' },
  { title: 'Cơ chế hoạt động', given: 'Diagram của những gì diễn ra khi chạy.', todo: 'Bạn lần theo từng mũi tên.' },
  { title: 'Giải thích code', given: 'Đoạn code ngắn đã được test.', todo: 'Bạn chạy, đổi một dòng, đoán trước kết quả.' },
  { title: 'Bài thực hành', given: 'Yêu cầu và điều kiện đạt.', todo: 'Bạn tự viết code.' },
  { title: 'Gợi ý', given: 'Hướng đi, không có code.', todo: 'Bạn mở khi đã kẹt khoảng 20 phút.' },
  { title: 'Lời giải', given: 'Code đầy đủ và lý do chọn cách đó.', todo: 'Bạn so với bài của mình, ghi lại điểm khác.' },
];

const entries: TimelineEntry[] = PARTS.map(({ title, given, todo }) => ({
  title,
  content: (
    <div className="grid gap-x-10 gap-y-1 text-pretty sm:grid-cols-2">
      <p>{given}</p>
      <p className="text-fd-muted-foreground">{todo}</p>
    </div>
  ),
}));

export function LessonSteps() {
  return <Timeline entries={entries} />;
}
