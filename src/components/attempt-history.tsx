"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSessionToken } from "@/lib/session";
import { supabase } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";

type AttemptRow = {
  id: string;
  quiz_slug: string;
  quiz_title: string;
  score: number;
  correct_count: number;
  total_questions: number;
  created_at: string;
};

export function AttemptHistory() {
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const token = getSessionToken();
    if (!token) return;
    let active = true;

    supabase
      .rpc("get_my_attempts", { p_session_token: token })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) setAttempts(data as AttemptRow[]);
        setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!loaded || attempts.length === 0) return null;

  return (
    <section className="mt-14 border-t border-ink pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Arsip pribadi</p>
          <h2 className="mt-2 font-display text-3xl leading-none sm:text-4xl">Riwayat latihanmu</h2>
          <p className="mt-2 text-sm text-muted">Tersimpan di browser ini, tanpa akun.</p>
        </div>
        <span className="stamp self-start sm:self-auto">Hanya di perangkat ini</span>
      </div>

      <div className="mt-6 overflow-x-auto border border-ink/15 bg-paper-light">
        <table className="editorial-table min-w-[600px]">
          <thead>
            <tr>
              <th>Latihan</th>
              <th>Skor</th>
              <th>Benar</th>
              <th>Tanggal</th>
              <th className="text-right">&nbsp;</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((attempt) => (
              <tr key={attempt.id}>
                <td className="font-medium text-ink">{attempt.quiz_title}</td>
                <td>
                  <span
                    className={`inline-flex min-w-9 justify-center border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      attempt.score >= 70
                        ? "border-moss/30 bg-moss/10 text-moss"
                        : "border-accent/30 bg-accent-soft text-accent"
                    }`}
                  >
                    {attempt.score}
                  </span>
                </td>
                <td className="font-mono text-xs text-ink-soft">
                  {attempt.correct_count}/{attempt.total_questions}
                </td>
                <td className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  {formatDate(attempt.created_at)}
                </td>
                <td className="text-right">
                  <Link
                    href={`/latihan/${attempt.quiz_slug}`}
                    className="link-line font-mono text-[9px] uppercase tracking-[0.14em] text-accent"
                  >
                    Ulangi
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
