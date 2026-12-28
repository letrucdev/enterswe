import { Timeline, type TimelineEntry } from '@/components/aceternity/timeline';
import { Uml } from '@/components/uml';
import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { Check, Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';

const EXPLAINED_SQL = `UPDATE tickets
SET buyer = 'An'
WHERE id = 1 AND buyer IS NULL;`;

const SOLUTION_SQL = `UPDATE coupons
SET uses_left = uses_left - 1
WHERE code = 'TET' AND uses_left > 0;`;

const RACE = `
actor a "An"
actor b "Bình"
db t "Vé"
a -> t : còn vé?
t --> a : còn 1
b -> t : còn vé?
t --> b : còn 1
a -> t : ghi An
b -> t : ghi Bình
`;

const CONDITIONS = ['Đúng một khách được giảm giá.', 'Khách còn lại được báo mã đã hết lượt.', 'Số lượt không bao giờ xuống dưới 0.'];

function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 text-pretty text-fd-muted-foreground [&_figure]:my-0">
      <p className="leading-snug font-semibold text-fd-foreground lg:text-2xl lg:tracking-tight">{title}</p>
      {children}
    </div>
  );
}

/** The same six parts as the table in `content/docs/(start)/how-to-learn.mdx`, told with one example. */
const STEPS: TimelineEntry[] = [
  {
    title: 'Lý thuyết',
    text: 'Mọi khái niệm đều ra đời để trả lời một câu hỏi có thật. Bạn bắt đầu từ chính câu hỏi ấy.',
    example: (
      <Example title="Vì sao một tấm vé lại bán được hai lần?">
        <p>
          Giữa lúc đọc thấy còn vé và lúc ghi tên người mua có một khe hở. Hai người cùng lọt vào khe hở đó thì cả hai đều tin mình đã mua được.
        </p>
      </Example>
    ),
  },
  {
    title: 'Cơ chế hoạt động',
    text: 'Diagram mở nắp cỗ máy đang chạy. Bạn lần theo từng mũi tên tới đúng nơi lỗi nảy sinh.',
    example: <Uml kind="sequence" title="Tấm vé cuối cùng" caption="Cả hai đều thấy còn vé, nên người ghi sau đè lên người ghi trước." code={RACE} />,
  },
  {
    title: 'Giải thích code',
    text: 'Vài dòng code đã được test, đủ ngắn để hiểu trọn. Đổi một dòng, đoán kết quả, rồi chạy thử.',
    example: (
      <Example title="Kiểm tra và ghi trong cùng một câu lệnh">
        <ServerCodeBlock lang="sql" code={EXPLAINED_SQL} />
        <p>Khe hở biến mất. Người đến sau sửa được 0 dòng và biết ngay vé đã hết.</p>
      </Example>
    ),
  },
  {
    title: 'Bài thực hành',
    text: 'Đến lượt bạn. Một bài toán mới, điều kiện đạt rõ ràng, và từng dòng code là của chính bạn.',
    example: (
      <Example title="Mã giảm giá còn đúng một lượt">
        <p>Hai khách nhập mã TET cùng một lúc. Bài của bạn đạt khi:</p>
        <ul className="border border-dashed text-fd-foreground">
          {CONDITIONS.map((condition) => (
            <li key={condition} className="flex items-baseline gap-3 border-b border-dashed px-4 py-3 last:border-b-0">
              <Check className="size-3.5 shrink-0 translate-y-0.5" aria-hidden />
              {condition}
            </li>
          ))}
        </ul>
      </Example>
    ),
  },
  {
    title: 'Gợi ý',
    text: 'Kẹt chừng 20 phút hãy mở. Gợi ý chỉ thắp sáng hướng đi, phần còn lại vẫn là của bạn.',
    example: (
      <Example title="Câu lệnh nào vừa kiểm tra, vừa ghi?">
        <div className="border bg-fd-card">
          <p className="flex items-center gap-2.5 border-b px-4 py-3 text-sm font-medium text-fd-foreground">
            <Lightbulb className="size-4 shrink-0" aria-hidden />
            Gợi ý 1
          </p>
          <p className="p-4">Đọc số lượt trước rồi mới trừ là mở lại đúng khe hở của tấm vé.</p>
        </div>
      </Example>
    ),
  },
  {
    title: 'Lời giải',
    text: 'Đặt bài của bạn cạnh lời giải và lý do đằng sau nó. Điểm khác nhau là thứ bạn sẽ nhớ lâu nhất.',
    example: (
      <Example title="Vẫn ý tưởng ấy, trong một bài toán khác">
        <ServerCodeBlock lang="sql" code={SOLUTION_SQL} />
        <p>Không cần đọc trước. Câu lệnh sửa được 0 dòng nghĩa là mã đã hết lượt.</p>
      </Example>
    ),
  },
];

export function LessonSteps() {
  return (
    <div className="mt-8 border">
      <p className="flex min-h-11 items-center border-b px-4 py-2 text-sm lg:px-6">Ví dụ: hai người cùng bấm mua tấm vé cuối cùng</p>
      <Timeline entries={STEPS} />
    </div>
  );
}
