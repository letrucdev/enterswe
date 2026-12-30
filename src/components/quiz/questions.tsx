'use client';
import { format, useSite } from '@/components/site-context';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import type { PublicQuestion, QuizAnswer, QuizRequest } from '@/lib/quiz';
import { Check, CircleAlert, CircleCheck, CircleX, Eye, RotateCcw } from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';

const MISSES_BEFORE_REVEAL = 2;

export function QuizQuestions({ lesson, questions }: { lesson: string; questions: PublicQuestion[] }) {
  const { quiz: t } = useSite().t;
  const list = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);
  /** For each finished question, whether the first try was correct. */
  const [firstTries, setFirstTries] = useState<Record<number, boolean>>({});
  const results = Object.values(firstTries);

  function restart() {
    setRound(round + 1);
    setFirstTries({});
    list.current?.focus();
  }

  return (
    <div ref={list} tabIndex={-1} className="scroll-mt-28 outline-none">
      {questions.map((question, index) => (
        <Question
          key={`${round}-${index}`}
          lesson={lesson}
          index={index}
          {...question}
          onFinish={(firstTry) => setFirstTries((current) => ({ ...current, [index]: firstTry }))}
        />
      ))}
      <div role="status">
        {results.length === questions.length && (
          <div className="not-prose my-5 flex flex-wrap items-center justify-between gap-3 border bg-fd-card px-4 py-3">
            <p className="font-medium">
              {format(t.score, { correct: String(results.filter(Boolean).length), total: String(questions.length) })}
            </p>
            <button type="button" onClick={restart} className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11 gap-2 px-4')}>
              <RotateCcw className="size-4" aria-hidden />
              {t.restart}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface QuestionProps extends PublicQuestion {
  lesson: string;
  index: number;
  onFinish: (firstTry: boolean) => void;
}

function Question({ lesson, index, question, options, multiple, onFinish }: QuestionProps) {
  const { t: { quiz: t }, href } = useSite();
  const id = useId();
  const [selected, setSelected] = useState<number[]>([]);
  const [answer, setAnswer] = useState<QuizAnswer>();
  const [misses, setMisses] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const correctOptions = answer?.result === 'correct' ? answer.correctOptions : undefined;

  function toggle(option: number) {
    if (!multiple) setSelected([option]);
    else setSelected(selected.includes(option) ? selected.filter((other) => other !== option) : [...selected, option]);
  }

  async function send(request: QuizRequest) {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch(href('/api/quiz'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      if (!response.ok) throw new Error(`The quiz answered ${response.status}`);
      const next: QuizAnswer = await response.json();
      setAnswer(next);
      if (next.result === 'wrong') setMisses(misses + 1);
      else {
        setRevealed(request.action === 'reveal');
        onFinish(request.action === 'check' && misses === 0);
      }
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="my-5 border px-4 py-3 wrap-anywhere [&_p]:my-1"
      onSubmit={(event) => {
        event.preventDefault();
        void send({ action: 'check', lesson, question: index, selected });
      }}
    >
      <div role={multiple ? 'group' : 'radiogroup'} aria-labelledby={`${id}-question`} aria-describedby={`${id}-how`}>
        <p id={`${id}-question`} className="font-medium">
          {index + 1}. <InlineCode text={question} />
        </p>
        <p id={`${id}-how`} className="text-sm text-fd-muted-foreground">{multiple ? t.chooseMany : t.chooseOne}</p>
        <div className="mt-2 flex flex-col">
          {options.map((option, optionIndex) => (
            <label
              key={optionIndex}
              className={cn('flex min-h-11 items-start gap-3 px-2 py-2', !correctOptions && 'cursor-pointer hover:bg-fd-accent')}
            >
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={id}
                checked={selected.includes(optionIndex)}
                disabled={correctOptions !== undefined}
                onChange={() => toggle(optionIndex)}
                className="mt-1.5 size-4 shrink-0 accent-fd-primary"
              />
              <span className="min-w-0 flex-1"><InlineCode text={option} /></span>
              {correctOptions?.includes(optionIndex) && (
                <span className="mt-1 flex shrink-0 items-center gap-1 text-sm font-medium">
                  <Check className="size-4" aria-hidden />
                  {t.correctOption}
                </span>
              )}
            </label>
          ))}
        </div>
      </div>
      <div role="status">
        {failed ? (
          <Feedback icon={<CircleAlert aria-hidden />} title={t.failed} />
        ) : answer?.result === 'correct' ? (
          <Feedback icon={revealed ? <Eye aria-hidden /> : <CircleCheck aria-hidden />} title={revealed ? t.revealed : t.correct}>
            <p><InlineCode text={answer.explanation} /></p>
          </Feedback>
        ) : answer ? (
          <Feedback icon={<CircleX aria-hidden />} title={answer.reasons.length > 0 ? t.wrong : t.missing}>
            {answer.reasons.map(({ option, reason }) => (
              <p key={option}>
                <strong><InlineCode text={options[option]} /></strong>: <InlineCode text={reason} />
              </p>
            ))}
          </Feedback>
        ) : null}
      </div>
      {!correctOptions && (
        <div className="not-prose mt-3 mb-1 flex flex-wrap gap-2">
          <button type="submit" disabled={selected.length === 0} aria-busy={pending} className={cn(buttonVariants({ variant: 'primary' }), 'min-h-11 px-4')}>
            {t.check}
          </button>
          {misses >= MISSES_BEFORE_REVEAL && (
            <button type="button" onClick={() => send({ action: 'reveal', lesson, question: index })} className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11 px-4')}>
              {t.reveal}
            </button>
          )}
        </div>
      )}
    </form>
  );
}

function Feedback({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="mt-2 border-t border-dashed pt-2">
      <p className="flex items-center gap-2 font-medium [&_svg]:size-4 [&_svg]:shrink-0">{icon}{title}</p>
      {children}
    </div>
  );
}

/** Quizzes are data, so the only markup in them is code between backticks. */
function InlineCode({ text }: { text: string }) {
  return text.split('`').map((part, index) => (index % 2 === 1 ? <code key={index}>{part}</code> : part));
}
