import Link from "next/link";
import { notFound } from "next/navigation";
import { QuizRunner } from "@/components/quiz-runner";
import { SetupNotice } from "@/components/setup-notice";
import { getPublicQuestions, getQuizBySlug } from "@/lib/data";

export default async function QuizPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let quiz: Awaited<ReturnType<typeof getQuizBySlug>> = null;
  let questions: Awaited<ReturnType<typeof getPublicQuestions>> = [];
  let setupError: string | null = null;

  try {
    quiz = await getQuizBySlug(slug);
    if (quiz) questions = await getPublicQuestions(quiz.id);
  } catch (error) {
    setupError = error instanceof Error ? error.message : "Unknown error";
  }

  if (setupError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <SetupNotice message={setupError} />
      </div>
    );
  }
  if (!quiz) notFound();

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/latihan"
        className="link-line inline-block font-mono text-[9px] uppercase tracking-[0.18em] text-muted hover:text-ink"
      >
        ← Kembali ke daftar latihan
      </Link>

      <div className="mt-7 grid gap-7 border-b border-ink/15 pb-8 lg:grid-cols-[1fr_260px] lg:items-end">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
            {quiz.subjects?.emoji ?? "🧪"} {quiz.subjects?.name ?? "Umum"}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.9] tracking-[-0.03em]">
            {quiz.title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-soft">{quiz.description}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4 border-t border-ink/15 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div>
            <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">Soal</dt>
            <dd className="mt-1 font-display text-4xl leading-none">{questions.length}</dd>
          </div>
          <div>
            <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">KKM</dt>
            <dd className="mt-1 font-display text-4xl leading-none">{quiz.passing_score}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8">
        <QuizRunner
          quizId={quiz.id}
          quizTitle={quiz.title}
          passingScore={quiz.passing_score}
          questions={questions}
        />
      </div>
    </div>
  );
}
