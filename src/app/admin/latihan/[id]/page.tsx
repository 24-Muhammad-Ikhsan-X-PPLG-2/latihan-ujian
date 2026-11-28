import Link from "next/link";
import { notFound } from "next/navigation";
import { QuizForm } from "@/components/admin/quiz-form";
import { ConfirmButton, SubmitButton } from "@/components/confirm-button";
import { SetupNotice } from "@/components/setup-notice";
import { getAdminQuestions, getAdminQuiz, getAdminSubjects } from "@/lib/data";
import {
  createQuestionAction,
  deleteQuestionAction,
  deleteQuizAction,
  updateQuizAction,
} from "../actions";
import UploadSoal from "@/components/admin/upload-soal";

export const metadata = { title: "Kelola Soal" };

export default async function QuizDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const { id } = await params;
  const { success, error } = await searchParams;

  let quiz: Awaited<ReturnType<typeof getAdminQuiz>> = null;
  let questions: Awaited<ReturnType<typeof getAdminQuestions>> = [];
  let subjects: Awaited<ReturnType<typeof getAdminSubjects>> = [];
  let setupError: string | null = null;

  try {
    [quiz, questions, subjects] = await Promise.all([
      getAdminQuiz(id),
      getAdminQuestions(id),
      getAdminSubjects(),
    ]);
  } catch (caught) {
    setupError = caught instanceof Error ? caught.message : "Unknown error";
  }

  if (setupError) {
    return (
      <div className="max-w-3xl">
        <SetupNotice message={setupError} />
      </div>
    );
  }
  if (!quiz) notFound();

  return (
    <div>
      <Link
        href="/admin/latihan"
        className="link-line font-mono text-[9px] uppercase tracking-[0.16em] text-muted hover:text-ink"
      >
        ← Kembali ke daftar latihan
      </Link>

      <div className="mt-5 border-b border-ink/15 pb-6">
        <p className="eyebrow">Kelola paket</p>
        <h1 className="mt-2 max-w-3xl font-display text-4xl leading-[0.95] sm:text-5xl">
          {quiz.title}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Ubah detail paket, tambah soal, atau hapus soal yang sudah ada.
        </p>
      </div>

      {success ? (
        <p className="mt-5 border border-moss/25 bg-moss/10 px-4 py-3 font-mono text-[10px] text-moss">
          {success}
        </p>
      ) : null}
      {error ? (
        <p className="mt-5 border border-accent/30 bg-accent-soft px-4 py-3 font-mono text-[10px] text-accent">
          {error}
        </p>
      ) : null}

      <div className="mt-7 grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="min-w-0 space-y-5">
          <section className="panel p-5 sm:p-6">
            <p className="eyebrow">Detail paket</p>
            <h2 className="mt-1 font-display text-2xl leading-none">
              Pengaturan
            </h2>
            <div className="mt-5">
              <QuizForm
                subjects={subjects}
                action={updateQuizAction}
                quiz={quiz}
                submitLabel="Simpan perubahan"
              />
            </div>
          </section>

          <section className="border border-accent/30 bg-paper-light p-5 sm:p-6">
            <p className="eyebrow text-accent">Zona berbahaya</p>
            <h2 className="mt-1 font-display text-2xl leading-none text-accent">
              Hapus paket
            </h2>
            <p className="mt-2 font-mono text-[9px] leading-5 text-muted">
              Menghapus paket akan menghapus semua soal di dalamnya.
            </p>
            <form action={deleteQuizAction} className="mt-4">
              <input type="hidden" name="id" value={quiz.id} />
              <ConfirmButton
                label="Hapus paket latihan"
                confirmText={`Hapus paket "${quiz.title}" dan semua soalnya?`}
                className="btn btn-danger btn-sm"
              />
            </form>
          </section>
        </div>

        <div className="min-w-0 space-y-5">
          <section className="panel p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Soal baru</p>
                <h2 className="mt-1 font-display text-2xl leading-none">
                  Tambah soal
                </h2>
                <p className="mt-2 font-mono text-[9px] leading-5 text-muted">
                  Tandai satu jawaban sebagai jawaban benar.
                </p>
              </div>
              <UploadSoal quizId={quiz.id} />
            </div>

            <form action={createQuestionAction} className="mt-5 space-y-4">
              <input type="hidden" name="quiz_id" value={quiz.id} />
              <div>
                <label htmlFor="prompt" className="label">
                  Pertanyaan
                </label>
                <textarea
                  id="prompt"
                  name="prompt"
                  required
                  rows={3}
                  maxLength={1000}
                  className="field"
                  placeholder="Tulis pertanyaan..."
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {(["A", "B", "C", "D"] as const).map((label, index) => (
                  <div key={label}>
                    <label
                      htmlFor={`option_${label}`}
                      className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft"
                    >
                      <input
                        type="radio"
                        name="correct"
                        value={label}
                        defaultChecked={index === 0}
                        className="h-3.5 w-3.5 accent-[#2d4a39]"
                      />
                      Opsi {label}
                      <span className="normal-case tracking-normal text-muted">
                        (benar)
                      </span>
                    </label>
                    <input
                      id={`option_${label}`}
                      name={`option_${label}`}
                      required
                      maxLength={500}
                      className="field"
                      placeholder={`Jawaban ${label}`}
                    />
                  </div>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="explanation" className="label">
                    Pembahasan{" "}
                    <span className="font-normal normal-case tracking-normal text-muted">
                      (opsional)
                    </span>
                  </label>
                  <input
                    id="explanation"
                    name="explanation"
                    maxLength={1000}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="question_sort" className="label">
                    Urutan
                  </label>
                  <input
                    id="question_sort"
                    name="sort_order"
                    type="number"
                    min={0}
                    defaultValue={questions.length + 1}
                    className="field"
                  />
                </div>
              </div>

              <SubmitButton label="Tambah soal" className="btn btn-accent" />
            </form>
          </section>

          <section className="panel p-5 sm:p-6">
            <div className="flex items-end justify-between gap-3 border-b border-ink/15 pb-4">
              <div>
                <p className="eyebrow">Daftar soal</p>
                <h2 className="mt-1 font-display text-2xl leading-none">
                  Soal tersimpan
                </h2>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                {questions.length} soal
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {questions.length === 0 ? (
                <p className="border border-dashed border-ink/20 px-4 py-8 text-center text-sm text-muted">
                  Belum ada soal. Tambahkan soal pertama di atas.
                </p>
              ) : (
                questions.map((question, index) => {
                  const correct = question.options.find(
                    (option) => option.is_correct,
                  );
                  return (
                    <div
                      key={question.id}
                      className="border border-ink/15 bg-paper p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="grid h-7 w-7 shrink-0 place-items-center border border-ink/20 font-mono text-[10px] text-ink-soft">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-6 text-ink">
                            {question.prompt}
                          </p>
                          <ul className="mt-2 space-y-1 font-mono text-[10px] leading-5 text-ink-soft">
                            {question.options.map((option) => (
                              <li
                                key={option.id}
                                className={
                                  option.is_correct
                                    ? "font-semibold text-moss"
                                    : ""
                                }
                              >
                                {option.label}. {option.content}
                                {option.is_correct ? " ✓" : ""}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-3">
                        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                          Kunci: {correct?.label ?? "-"}
                        </p>
                        <form action={deleteQuestionAction}>
                          <input type="hidden" name="quiz_id" value={quiz.id} />
                          <input type="hidden" name="id" value={question.id} />
                          <ConfirmButton
                            label="Hapus soal"
                            confirmText={`Hapus soal "${question.prompt}"?`}
                            className="font-mono text-[9px] uppercase tracking-[0.12em] text-accent hover:underline"
                          />
                        </form>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
