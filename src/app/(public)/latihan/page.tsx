import Link from "next/link";
import { AttemptHistory } from "@/components/attempt-history";
import { EmptyState, SetupNotice } from "@/components/setup-notice";
import { getPublishedQuizzes, getQuestionCountByQuiz } from "@/lib/data";

export const metadata = { title: "Latihan Soal" };

export default async function PracticePage() {
  let quizzes: Awaited<ReturnType<typeof getPublishedQuizzes>> = [];
  let counts: Record<string, number> = {};
  let setupError: string | null = null;

  try {
    [quizzes, counts] = await Promise.all([getPublishedQuizzes(), getQuestionCountByQuiz()]);
  } catch (error) {
    setupError = error instanceof Error ? error.message : "Unknown error";
  }

  return (
    <div>
      <section className="border-b border-ink/15">
        <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
          <p className="eyebrow">03 — Ruang latihan</p>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <h1 className="font-display text-[clamp(3rem,7vw,6.5rem)] leading-[0.86] tracking-[-0.03em]">
              Uji pemahaman.
              <br />
              <span className="italic text-accent">Tanpa login.</span>
            </h1>
            <div className="border-l border-ink/15 pl-5">
              <p className="max-w-md text-sm leading-7 text-ink-soft">
                Pilih paket, isi nama, lalu kerjakan. Skor dan pembahasan langsung tampil setelah
                semua soal dijawab.
              </p>
              <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                {quizzes.length} paket tersedia · {Object.values(counts).reduce((total, count) => total + count, 0)} soal
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
        {setupError ? (
          <div className="mb-8">
            <SetupNotice message={setupError} />
          </div>
        ) : null}

        {!setupError && quizzes.length === 0 ? (
          <EmptyState
            title="Belum ada latihan"
            description="Paket latihan yang dipublikasikan admin akan tampil di halaman ini."
          />
        ) : null}

        <div className="border-t border-ink">
          {quizzes.map((quiz, index) => {
            const total = counts[quiz.id] ?? 0;
            return (
              <Link
                key={quiz.id}
                href={`/latihan/${quiz.slug}`}
                className="group grid grid-cols-[32px_1fr_auto] gap-3 border-b border-ink/15 py-6 transition hover:bg-paper-light hover:px-3 sm:grid-cols-[60px_1fr_150px_110px_28px] sm:items-center sm:gap-4 sm:py-7"
              >
                <span className="font-display text-3xl leading-none text-ink/20 transition group-hover:text-accent sm:text-4xl">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-accent">
                    {quiz.subjects?.name ?? "Umum"}
                  </p>
                  <h2 className="mt-1 font-display text-2xl leading-tight transition group-hover:text-accent sm:text-3xl">
                    {quiz.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 max-w-2xl text-sm leading-6 text-muted">
                    {quiz.description}
                  </p>
                </div>
                <div className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-muted sm:block">
                  <p>{total} soal</p>
                  <p className="mt-1">KKM {quiz.passing_score}</p>
                </div>
                <div className="col-span-2 flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted sm:hidden">
                  <span>{total} soal</span>
                  <span aria-hidden>·</span>
                  <span>KKM {quiz.passing_score}</span>
                </div>
                <span className="col-start-3 row-start-1 justify-self-end font-mono text-sm text-muted transition group-hover:-translate-y-0.5 group-hover:text-accent sm:col-start-auto sm:row-start-auto">
                  ↗
                </span>
              </Link>
            );
          })}
        </div>

        <AttemptHistory />
      </div>
    </div>
  );
}
