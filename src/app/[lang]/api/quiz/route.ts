import { answerQuiz, quizRequestSchema } from '@/lib/quiz';
import { getRouteSite } from '@/lib/route-site';

/** The browser asks here for each answer, because the page does not contain any. */
export async function POST(req: Request, { params }: RouteContext<'/[lang]/api/quiz'>) {
  const { quizzes } = await getRouteSite(params);
  const request = quizRequestSchema.safeParse(await req.json().catch(() => null));
  if (!request.success) return new Response(null, { status: 400 });

  const quiz = quizzes.get(request.data.lesson);
  const answer = quiz && answerQuiz(quiz, request.data);
  return answer ? Response.json(answer) : new Response(null, { status: 404 });
}
