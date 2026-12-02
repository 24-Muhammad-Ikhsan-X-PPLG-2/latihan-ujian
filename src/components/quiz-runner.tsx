"use client";

import { useState } from "react";
import Link from "next/link";
import { getSessionToken } from "@/lib/session";
import { supabase } from "@/lib/supabase/client";
import type { PublicQuestion } from "@/lib/types";
import { MathText } from "./MathText";

type Result = {
  attempt_id: string;
  score: number;
  correct_count: number;
  total_questions: number;
  passed: boolean;
};

type ReviewRow = {
  prompt: string;
  explanation: string;
  selected_label: string | null;
  selected_content: string | null;
  correct_label: string | null;
  correct_content: string | null;
  is_correct: boolean;
};

type Props = {
  quizId: string;
  quizTitle: string;
  passingScore: number;
  questions: PublicQuestion[];
};

export function QuizRunner({
  quizId,
  quizTitle,
  passingScore,
  questions,
}: Props) {
  const [phase, setPhase] = useState<"form" | "quiz" | "result">("form");
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [review, setReview] = useState<ReviewRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function finish() {
    const cleanName = name.trim();
    const token = getSessionToken();
    if (!cleanName || !token) {
      setError("Isi nama terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc(
      "submit_quiz_attempt",
      {
        p_quiz_id: quizId,
        p_participant_name: cleanName,
        p_session_token: token,
        p_answers: answers,
      },
    );

    if (rpcError) {
      setError(rpcError.message);
      setLoading(false);
      return;
    }

    const submitted = (Array.isArray(data) ? data[0] : data) as
      | Result
      | undefined;
    if (!submitted) {
      setError("Hasil latihan tidak dapat disimpan. Silakan coba lagi.");
      setLoading(false);
      return;
    }

    setResult(submitted);
    const reviewResponse = await supabase.rpc("get_attempt_review", {
      p_attempt_id: submitted.attempt_id,
      p_session_token: token,
    });
    if (!reviewResponse.error && reviewResponse.data) {
      setReview(reviewResponse.data as ReviewRow[]);
    }
    setPhase("result");
    setLoading(false);
  }

  function restart() {
    setAnswers({});
    setCurrent(0);
    setResult(null);
    setReview([]);
    setPhase("quiz");
    setError(null);
  }

  if (questions.length === 0) {
    return (
      <div className="border border-dashed border-ink/25 bg-paper-light px-6 py-14 text-center">
        <span className="font-display text-4xl italic text-accent">*</span>
        <p className="mt-3 font-display text-2xl">
          Belum ada soal pada paket ini.
        </p>
        <p className="mt-2 text-sm text-muted">
          Admin belum menambahkan soal untuk latihan ini.
        </p>
      </div>
    );
  }

  if (phase === "form") {
    return (
      <div className="relative border border-ink bg-paper-light p-6 shadow-[8px_8px_0_0_#171410] sm:p-9">
        <span className="absolute -right-3 -top-3 border border-ink bg-accent px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-white">
          Lembar latihan
        </span>
        <div className="flex items-start gap-4 border-b border-ink/15 pb-5">
          <span className="grid h-12 w-12 shrink-0 place-items-center border border-ink bg-highlight font-display text-2xl italic">
            ?
          </span>
          <div>
            <p className="eyebrow">Sebelum mulai</p>
            <h2 className="mt-1 font-display text-3xl leading-none sm:text-4xl">
              Siap mengerjakan?
            </h2>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              {questions.length} soal · KKM {passingScore} · pilihan ganda
            </p>
          </div>
        </div>

        <p className="mt-5 max-w-xl text-sm leading-7 text-ink-soft">
          Kamu tidak perlu login. Cukup isi nama supaya hasil latihan bisa
          ditampilkan. Nama dan riwayat hanya disimpan di browser ini.
        </p>

        <form
          className="mt-7"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) {
              setError("Nama wajib diisi.");
              return;
            }
            setError(null);
            setPhase("quiz");
          }}
        >
          <label htmlFor="participant-name" className="label">
            Nama siswa
          </label>
          <input
            id="participant-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            placeholder="Tulis namamu di sini..."
            className="w-full border-0 border-b-2 border-ink bg-transparent px-0 py-3 font-display text-2xl text-ink outline-none transition placeholder:text-muted/40 focus:border-accent sm:text-3xl"
          />
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[8px] uppercase tracking-[0.16em] text-muted">
            <span>● Tanpa akun</span>
            <span>● Bisa diulang</span>
            <span>● Pembahasan tersedia</span>
          </div>
          {error ? (
            <p className="mt-4 border border-accent/30 bg-accent-soft px-3 py-2 font-mono text-[10px] text-accent">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-accent mt-6">
            Mulai mengerjakan →
          </button>
        </form>
      </div>
    );
  }

  if (phase === "result" && result) {
    return (
      <div className="space-y-6">
        <div className="border border-ink bg-paper-light">
          <div className="grid lg:grid-cols-[1fr_280px]">
            <div className="p-6 sm:p-9">
              <p className="eyebrow">Hasil latihan · {quizTitle}</p>
              <h2 className="mt-3 font-display text-[clamp(2.75rem,6vw,4.5rem)] leading-[0.9]">
                {result.passed ? (
                  <>
                    Lulus. <span className="italic text-accent">Bagus.</span>
                  </>
                ) : (
                  <>
                    Belum lulus.{" "}
                    <span className="italic text-accent">Coba lagi.</span>
                  </>
                )}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-ink-soft">
                {result.passed
                  ? "Pemahamanmu sudah sampai. Baca ulang bagian yang masih ragu, lalu bantu teman yang belum sempat latihan."
                  : "Tidak apa-apa. Lihat pembahasan di bawah, pahami polanya, lalu kerjakan sekali lagi."}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={restart}
                  className="btn btn-accent"
                >
                  Kerjakan lagi
                </button>
                <Link href="/latihan" className="btn btn-outline">
                  Paket lain
                </Link>
              </div>
              <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                Peserta: {name} · KKM {passingScore}
              </p>
            </div>

            <aside className="flex flex-col justify-between border-t border-ink/15 bg-ink p-6 text-paper sm:p-8 lg:border-l lg:border-t-0">
              <div>
                <p className="eyebrow text-paper/45">Skor akhir</p>
                <p className="mt-2 font-display text-[7rem] leading-[0.8] text-highlight">
                  {result.score}
                </p>
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-paper/50">
                  dari 100
                </p>
              </div>
              <dl className="mt-8 space-y-2 border-t border-paper/20 pt-4 font-mono text-[9px] uppercase tracking-[0.14em]">
                <div className="flex justify-between gap-3">
                  <dt className="text-paper/45">Benar</dt>
                  <dd>
                    {result.correct_count}/{result.total_questions}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-paper/45">Status</dt>
                  <dd
                    className={result.passed ? "text-highlight" : "text-accent"}
                  >
                    {result.passed ? "Lulus" : "Perlu diulang"}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>

        {review.length > 0 ? (
          <div className="border border-ink/15 bg-paper-light p-6 sm:p-9">
            <div className="flex flex-col gap-3 border-b border-ink/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Lembar pembahasan</p>
                <h3 className="mt-1 font-display text-3xl leading-none">
                  Pembahasan
                </h3>
              </div>
              <span className="stamp self-start sm:self-auto">
                Baca sampai habis
              </span>
            </div>

            <div className="divide-y divide-ink/10">
              {review.map((row, index) => (
                <div
                  key={index}
                  className="grid gap-3 py-5 sm:grid-cols-[40px_1fr]"
                >
                  <span
                    className={`grid h-8 w-8 place-items-center border font-mono text-xs font-bold ${
                      row.is_correct
                        ? "border-moss bg-moss text-paper"
                        : "border-accent bg-accent text-white"
                    }`}
                  >
                    {row.is_correct ? "✓" : "✕"}
                  </span>
                  <div>
                    <p className="font-display text-lg leading-snug text-ink sm:text-xl">
                      {index + 1}. {row.prompt}
                    </p>
                    <div className="mt-2 space-y-1 font-mono text-[10px] leading-5">
                      <p className="text-ink-soft">
                        Jawabanmu:{" "}
                        <span className="text-ink">
                          {row.selected_label
                            ? `${row.selected_label}. ${row.selected_content}`
                            : "Tidak dijawab"}
                        </span>
                      </p>
                      <p className="text-moss">
                        Kunci: {row.correct_label}. {row.correct_content}
                      </p>
                    </div>
                    {row.explanation ? (
                      <p className="mt-3 border-l-2 border-highlight bg-paper px-3 py-2 text-xs leading-6 text-ink-soft">
                        {row.explanation}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  const question = questions[current];
  const answered = Object.keys(answers).length;
  const progress = Math.round((current / questions.length) * 100);

  return (
    <div className="border border-ink bg-paper-light">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 bg-paper px-4 py-3 sm:px-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-soft">
          Soal {String(current + 1).padStart(2, "0")} /{" "}
          {String(questions.length).padStart(2, "0")}
        </p>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
          {name} · {answered} dijawab
        </p>
      </div>
      <div className="h-1 bg-ink/10">
        <div
          className="h-full bg-accent transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="p-5 sm:p-9">
        <p className="eyebrow">Pertanyaan</p>
        <h2 className="mt-3 max-w-3xl font-display text-2xl leading-tight text-ink sm:text-3xl">
          <MathText text={question.prompt} />
        </h2>

        <div className="mt-7 space-y-2.5">
          {question.options.map((option) => {
            const selected = answers[question.id] === option.id;
            return (
              <label
                key={option.id}
                className={`group flex cursor-pointer items-start gap-4 border p-4 transition focus-within:border-accent ${
                  selected
                    ? "border-ink bg-highlight/50"
                    : "border-ink/15 bg-paper hover:border-ink/40"
                }`}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option.id}
                  checked={selected}
                  onChange={() =>
                    setAnswers((previous) => ({
                      ...previous,
                      [question.id]: option.id,
                    }))
                  }
                  className="sr-only"
                />
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center border font-mono text-xs font-semibold transition ${
                    selected
                      ? "border-ink bg-ink text-paper"
                      : "border-ink/20 text-ink-soft group-hover:border-ink"
                  }`}
                >
                  {option.label}
                </span>
                <span className="pt-1 text-sm leading-6 text-ink sm:text-[15px]">
                  <MathText text={option.content} />
                </span>
                <span
                  className={`ml-auto pt-1 font-mono text-xs ${selected ? "text-accent" : "text-transparent"}`}
                  aria-hidden
                >
                  ✓
                </span>
              </label>
            );
          })}
        </div>

        {error ? (
          <p className="mt-5 border border-accent/30 bg-accent-soft px-3 py-2 font-mono text-[10px] text-accent">
            {error}
          </p>
        ) : null}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-ink/15 pt-5">
          <button
            type="button"
            onClick={() => setCurrent((value) => Math.max(0, value - 1))}
            disabled={current === 0}
            className="btn btn-ghost btn-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Sebelumnya
          </button>
          <p className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-muted sm:block">
            {answered}/{questions.length} dijawab
          </p>
          {current < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrent((value) => value + 1)}
              className="btn btn-sm"
            >
              Selanjutnya →
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              disabled={loading}
              className="btn btn-accent btn-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Menghitung..." : "Kumpulkan jawaban"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
