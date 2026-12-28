import { Timeline, type TimelineEntry } from '@/components/aceternity/timeline';
import { docsRoute } from '@/lib/shared';
import { BookOpen, CodeXml, GitCompareArrows, Lightbulb, PencilLine, Workflow } from 'lucide-react';
import Link from 'next/link';

/** The same six parts as the table in `content/docs/(start)/how-to-learn.mdx`. */
const STEPS: TimelineEntry[] = [
  { title: 'Lý thuyết', icon: <BookOpen />, text: 'Mọi khái niệm đều ra đời để trả lời một câu hỏi có thật. Bạn bắt đầu từ chính câu hỏi ấy.' },
  { title: 'Cơ chế hoạt động', icon: <Workflow />, text: 'Diagram mở nắp cỗ máy đang chạy. Bạn lần theo từng mũi tên cho tới khi mọi thứ sáng rõ.' },
  { title: 'Giải thích code', icon: <CodeXml />, text: 'Vài dòng code đã được test, đủ ngắn để hiểu trọn. Đổi một dòng, đoán kết quả, rồi chạy thử.' },
  { title: 'Bài thực hành', icon: <PencilLine />, text: 'Đến lượt bạn. Một bài toán mới, điều kiện đạt rõ ràng, và từng dòng code là của chính bạn.' },
  { title: 'Gợi ý', icon: <Lightbulb />, text: 'Kẹt chừng 20 phút hãy mở. Gợi ý chỉ thắp sáng hướng đi, phần còn lại vẫn là của bạn.' },
  { title: 'Lời giải', icon: <GitCompareArrows />, text: 'Đặt bài của bạn cạnh lời giải và lý do đằng sau nó. Điểm khác nhau là thứ bạn sẽ nhớ lâu nhất.' },
];

export function LessonSteps() {
  return (
    <section className="mt-24">
      <Timeline
        entries={STEPS}
        heading={
          <>
            <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">Từ hiểu đến làm được</h2>
            <p className="mt-3 text-pretty text-fd-muted-foreground">
              Mỗi bài kỹ thuật là một hành trình sáu bước: khởi đầu bằng một câu hỏi, khép lại bằng code do chính tay bạn viết.
            </p>
            <Link href={`${docsRoute}/how-to-learn`} className="mt-4 inline-block py-1 underline underline-offset-4">Đọc trang Cách học</Link>
          </>
        }
      />
    </section>
  );
}
