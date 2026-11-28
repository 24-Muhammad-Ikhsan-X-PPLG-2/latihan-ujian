import { ConfirmButton, SubmitButton } from "@/components/confirm-button";
import { SetupNotice } from "@/components/setup-notice";
import { getAdminSubjects } from "@/lib/data";
import { createSubjectAction, deleteSubjectAction } from "./actions";

export const metadata = { title: "Mata Pelajaran" };

export default async function AdminSubjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const { success, error } = await searchParams;

  let subjects: Awaited<ReturnType<typeof getAdminSubjects>> = [];
  let setupError: string | null = null;
  try {
    subjects = await getAdminSubjects();
  } catch (caught) {
    setupError = caught instanceof Error ? caught.message : "Unknown error";
  }

  return (
    <div>
      <div className="border-b border-ink/15 pb-6">
        <p className="eyebrow">Struktur konten · 01</p>
        <h1 className="mt-2 font-display text-4xl leading-none sm:text-5xl">Mata Pelajaran</h1>
        <p className="mt-2 text-sm text-muted">
          Kategori untuk mengelompokkan materi dan paket latihan soal.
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
      {setupError ? (
        <div className="mt-5">
          <SetupNotice message={setupError} />
        </div>
      ) : null}

      <div className="mt-7 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="panel min-w-0 p-5 sm:p-6">
          <p className="eyebrow">Formulir baru</p>
          <h2 className="mt-1 font-display text-2xl leading-none">Tambah mata pelajaran</h2>
          <form action={createSubjectAction} className="mt-5 space-y-4">
            <div>
              <label htmlFor="name" className="label">
                Nama mata pelajaran
              </label>
              <input
                id="name"
                name="name"
                required
                maxLength={120}
                placeholder="Contoh: Pemrograman Web"
                className="field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="emoji" className="label">
                  Emoji
                </label>
                <input id="emoji" name="emoji" maxLength={8} defaultValue="📘" className="field" />
              </div>
              <div>
                <label htmlFor="sort_order" className="label">
                  Urutan
                </label>
                <input
                  id="sort_order"
                  name="sort_order"
                  type="number"
                  min={0}
                  defaultValue={0}
                  className="field"
                />
              </div>
            </div>
            <div>
              <label htmlFor="slug" className="label">
                Slug <span className="font-normal normal-case tracking-normal text-muted">(opsional)</span>
              </label>
              <input id="slug" name="slug" placeholder="Diotomatis dari nama" className="field" />
            </div>
            <div>
              <label htmlFor="description" className="label">
                Deskripsi
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                maxLength={300}
                className="field"
              />
            </div>
            <SubmitButton label="Simpan mata pelajaran" className="btn btn-accent" />
          </form>
        </section>

        <section className="panel min-w-0 p-5 sm:p-6">
          <div className="flex items-end justify-between gap-3 border-b border-ink/15 pb-4">
            <div>
              <p className="eyebrow">Daftar</p>
              <h2 className="mt-1 font-display text-2xl leading-none">Mata pelajaran</h2>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              {subjects.length} entri
            </span>
          </div>
          <p className="mt-3 font-mono text-[9px] leading-5 text-muted">
            Menghapus mapel juga menghapus materi dan soal di dalamnya.
          </p>

          <div className="mt-4 border-t border-ink/15">
            {subjects.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">Belum ada data.</p>
            ) : (
              subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="flex items-center gap-3 border-b border-ink/10 py-3.5"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center border border-ink/15 bg-paper text-lg">
                    {subject.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{subject.name}</p>
                    <p className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                      /{subject.slug}
                    </p>
                  </div>
                  <form action={deleteSubjectAction}>
                    <input type="hidden" name="id" value={subject.id} />
                    <ConfirmButton
                      label="Hapus"
                      confirmText={`Hapus ${subject.name} beserta semua materi dan soalnya?`}
                      className="btn btn-danger btn-sm"
                    />
                  </form>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
