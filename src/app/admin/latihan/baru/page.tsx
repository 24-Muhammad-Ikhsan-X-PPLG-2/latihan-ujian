import Link from "next/link";
import { QuizForm } from "@/components/admin/quiz-form";
import { SetupNotice } from "@/components/setup-notice";
import { getAdminSubjects } from "@/lib/data";
import { createQuizAction } from "../actions";

export const metadata = { title: "Buat Paket Latihan" };

export default async function NewQuizPage() {
  let subjects: Awaited<ReturnType<typeof getAdminSubjects>> = [];
  let setupError: string | null = null;
  try {
    subjects = await getAdminSubjects();
  } catch (caught) {
    setupError = caught instanceof Error ? caught.message : "Unknown error";
  }

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/latihan"
        className="link-line font-mono text-[9px] uppercase tracking-[0.16em] text-muted hover:text-ink"
      >
        ← Kembali ke daftar latihan
      </Link>
      <div className="mt-5 border-b border-ink/15 pb-5">
        <p className="eyebrow">Paket baru</p>
        <h1 className="mt-2 font-display text-4xl leading-none">Buat Paket Latihan</h1>
        <p className="mt-2 text-sm text-muted">
          Setelah paket dibuat, tambahkan soal pada halaman kelola soal.
        </p>
      </div>

      {setupError ? (
        <div className="mt-5">
          <SetupNotice message={setupError} />
        </div>
      ) : null}

      <div className="panel mt-6 p-5 sm:p-7">
        <QuizForm subjects={subjects} action={createQuizAction} submitLabel="Buat paket latihan" />
      </div>
    </div>
  );
}
