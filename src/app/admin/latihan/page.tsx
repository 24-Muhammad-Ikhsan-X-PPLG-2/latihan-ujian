import Link from "next/link";
import { ConfirmButton } from "@/components/confirm-button";
import { SetupNotice } from "@/components/setup-notice";
import { getAdminQuizzes } from "@/lib/data";
import { deleteQuizAction } from "./actions";

export const metadata = { title: "Kelola Latihan" };

export default async function AdminQuizzesPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const { success, error } = await searchParams;

  let quizzes: Awaited<ReturnType<typeof getAdminQuizzes>> = [];
  let setupError: string | null = null;
  try {
    quizzes = await getAdminQuizzes();
  } catch (caught) {
    setupError = caught instanceof Error ? caught.message : "Unknown error";
  }

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-ink/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Struktur konten · 03</p>
          <h1 className="mt-2 font-display text-4xl leading-none sm:text-5xl">Latihan & Soal</h1>
          <p className="mt-2 text-sm text-muted">Buat paket latihan lalu tambahkan soal pilihan ganda.</p>
        </div>
        <Link href="/admin/latihan/baru" className="btn btn-accent btn-sm self-start sm:self-auto">
          + Buat paket latihan
        </Link>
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
      {setupError ? (
        <div className="mt-5">
          <SetupNotice message={setupError} />
        </div>
      ) : null}

      <div className="mt-7 w-full min-w-0 overflow-hidden border border-ink/15 bg-paper-light">
        {quizzes.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted">Belum ada paket latihan.</p>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="editorial-table min-w-[720px]">
              <thead>
                <tr>
                  <th>Paket latihan</th>
                  <th>Mapel</th>
                  <th>KKM</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {quizzes.map((quiz) => (
                  <tr key={quiz.id}>
                    <td>
                      <p className="font-medium text-ink">{quiz.title}</p>
                      <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                        /{quiz.slug}
                      </p>
                    </td>
                    <td className="text-ink-soft">{quiz.subjects?.name ?? "-"}</td>
                    <td className="font-mono text-xs text-ink-soft">{quiz.passing_score}</td>
                    <td>
                      <span className={quiz.is_published ? "badge badge-live" : "badge badge-draft"}>
                        {quiz.is_published ? "Live" : "Draft"}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/admin/latihan/${quiz.id}`} className="btn btn-sm">
                          Kelola soal
                        </Link>
                        <form action={deleteQuizAction}>
                          <input type="hidden" name="id" value={quiz.id} />
                          <ConfirmButton
                            label="Hapus"
                            confirmText={`Hapus paket "${quiz.title}" beserta semua soalnya?`}
                            className="btn btn-danger btn-sm"
                          />
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
