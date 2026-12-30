import { sourceLanguage, type Lang } from '@/lib/languages';
import { z } from 'zod';

const QUESTIONS_PER_LESSON = 5;
const MIN_OPTIONS = 3;
const MAX_OPTIONS = 5;

const text = z.string().trim().min(1);

const wrongOption = z.strictObject({ text, reason: text }).transform((option) => ({ ...option, correct: false as const }));
const correctOption = z.strictObject({ text, correct: z.literal(true) });
/** Only the source names the correct options. A translation has no reason there, and `getQuizzes` compares the two. */
const translatedCorrectOption = z.strictObject({ text }).transform((option) => ({ ...option, correct: true as const }));

const createFileSchema = <Option extends z.ZodType<QuizOption>>(option: Option) =>
  z.strictObject({
    questions: z
      .array(
        z.strictObject({
          question: text,
          options: z
            .array(option)
            .min(MIN_OPTIONS)
            .max(MAX_OPTIONS)
            .refine((options) => options.some(({ correct }) => correct) && options.some(({ correct }) => !correct), 'Needs a correct and a wrong option'),
          explanation: text,
        }),
      )
      .length(QUESTIONS_PER_LESSON),
  });

type QuizOption = { text: string; correct: true } | { text: string; correct: false; reason: string };

export const quizFileSchema = createFileSchema(z.union([correctOption, wrongOption]));
export const translatedQuizFileSchema = createFileSchema(z.union([translatedCorrectOption, wrongOption]));

type Quiz = z.output<typeof quizFileSchema>['questions'];

interface QuizFile {
  path: string;
  questions: Quiz;
}

/** What the browser may know before the reader answers. */
export interface PublicQuestion {
  question: string;
  options: string[];
  multiple: boolean;
}

/** `reasons` is empty when nothing chosen is wrong, but something is missing. */
export type QuizAnswer =
  | { result: 'correct'; correctOptions: number[]; explanation: string }
  | { result: 'wrong'; reasons: { option: number; reason: string }[] };

const selection = { lesson: z.string(), question: z.int().nonnegative() };

export const quizRequestSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('check'), ...selection, selected: z.array(z.int().nonnegative()).min(1).max(MAX_OPTIONS) }),
  z.strictObject({ action: z.literal('reveal'), ...selection }),
]);

export type QuizRequest = z.input<typeof quizRequestSchema>;

const getLesson = (path: string) => path.replace(/\.yaml$/, '');
const getPattern = (quiz: Quiz) => JSON.stringify(quiz.map(({ options }) => options.map(({ correct }) => correct)));

/** The quizzes of a language by the path of their lesson. A translation with other correct options breaks the build. */
export function getQuizzes(lang: Lang, files: QuizFile[], sources: QuizFile[]) {
  const patterns = new Map(sources.map(({ path, questions }) => [path, getPattern(questions)]));
  for (const { path, questions } of files) {
    if (patterns.get(path) !== getPattern(questions)) {
      throw new Error(`The correct options of the ${lang} quiz ${path} differ from the ${sourceLanguage} one`);
    }
  }
  return new Map(files.map(({ path, questions }) => [getLesson(path), questions]));
}

export const toPublicQuestions = (quiz: Quiz): PublicQuestion[] =>
  quiz.map(({ question, options }) => ({
    question,
    options: options.map((option) => option.text),
    multiple: options.filter(({ correct }) => correct).length > 1,
  }));

/** Undefined when the quiz has no such question or option. */
export function answerQuiz(quiz: Quiz, request: z.output<typeof quizRequestSchema>): QuizAnswer | undefined {
  const question = quiz[request.question];
  if (!question) return;
  const { options, explanation } = question;
  const correctOptions = options.flatMap(({ correct }, index) => (correct ? [index] : []));
  const solved: QuizAnswer = { result: 'correct', correctOptions, explanation };
  if (request.action === 'reveal') return solved;

  const selected = new Set(request.selected);
  if ([...selected].some((index) => index >= options.length)) return;
  const reasons = options.flatMap((option, index) => (selected.has(index) && !option.correct ? [{ option: index, reason: option.reason }] : []));
  const complete = correctOptions.every((index) => selected.has(index));
  return complete && reasons.length === 0 ? solved : { result: 'wrong', reasons };
}
