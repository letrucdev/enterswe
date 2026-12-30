import { getCurrentSite } from '@/lib/current-site';
import { toPublicQuestions } from '@/lib/quiz';
import type { TOCItemType } from 'fumadocs-core/toc';
import { Heading } from 'fumadocs-ui/components/heading';
import { QuizQuestions } from './questions';

const HEADING_ID = 'review';

export const getQuizTocItem = (title: string): TOCItemType => ({ title, url: `#${HEADING_ID}`, depth: 2 });

/** The end of a lesson. `lesson` is its path below `/docs`. */
export async function Quiz({ lesson }: { lesson: string }) {
  const { quizzes, t } = await getCurrentSite();
  const quiz = quizzes.get(lesson);
  if (!quiz) return null;
  return (
    <>
      <Heading as="h2" id={HEADING_ID}>{t.client.quiz.heading}</Heading>
      <p>{t.client.quiz.intro}</p>
      <QuizQuestions lesson={lesson} questions={toPublicQuestions(quiz)} />
    </>
  );
}
