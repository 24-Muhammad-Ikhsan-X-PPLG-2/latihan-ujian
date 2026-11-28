import Link from "next/link";
import { EmptyState, SetupNotice } from "@/components/setup-notice";
import { getPublishedMaterials, getSubjects } from "@/lib/data";

export const metadata = { title: "Materi Belajar" };

export default async function MaterialsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const search = (q ?? "").trim().replace(/[,%()]/g, " ").slice(0, 80);

  let subjects: Awaited<ReturnType<typeof getSubjects>> = [];
  let materials: Awaited<ReturnType<typeof getPublishedMaterials>> = [];
  let setupError: string | null = null;

  try {
    [subjects, materials] = await Promise.all([
      getSubjects(),
      getPublishedMaterials(search || undefined),
    ]);
  } catch (error) {
    setupError = error instanceof Error ? error.message : "Unknown error";
  }

  return (
    <div>
      <section className="border-b border-ink/15">
        <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
          <p className="eyebrow">02 — Perpustakaan</p>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <h1 className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.88] tracking-[-0.03em]">
              Materi,
              <br />
              <span className="italic text-accent">tanpa basa-basi.</span>
            </h1>
            <div>
              <p className="max-w-md text-sm leading-7 text-ink-soft">
                Semua bacaan diambil langsung dari database. Dibaca bebas, kapan pun, oleh siapa pun
                di kelas XI PPLG 2.
              </p>
              <form action="/materi" method="get" className="mt-5 flex items-end gap-3">
                <div className="flex-1">
                  <label htmlFor="q" className="label">
                    Cari materi
                  </label>
                  <input
                    id="q"
                    type="search"
                    name="q"
                    defaultValue={q ?? ""}
                    placeholder="Ketik judul atau ringkasan..."
                    className="field"
                  />
                </div>
                <button type="submit" className="btn btn-sm h-[42px] px-4">
                  Cari →
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
        {setupError ? (
          <div className="mb-10">
            <SetupNotice message={setupError} />
          </div>
        ) : null}

        {!setupError && subjects.length === 0 ? (
          <EmptyState
            title="Belum ada mata pelajaran"
            description="Admin perlu menambahkan mata pelajaran dan materi terlebih dahulu dari panel admin."
          />
        ) : null}

        {!setupError && subjects.length > 0 && search && materials.length === 0 ? (
          <div className="mb-10 border border-ink/15 bg-paper-light px-5 py-8 text-center">
            <p className="font-display text-2xl">Tidak ada materi untuk “{search}”.</p>
            <Link href="/materi" className="link-line mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              Reset pencarian
            </Link>
          </div>
        ) : null}

        <div className="space-y-14">
          {subjects.map((subject) => {
            const items = materials.filter((material) => material.subject_id === subject.id);
            if (search && items.length === 0) return null;

            return (
              <section key={subject.id} className="grid gap-6 lg:grid-cols-[230px_1fr] lg:gap-10">
                <div className="lg:sticky lg:top-32 lg:self-start">
                  <div className="flex items-center gap-3">
                    <span className="grid h-12 w-12 place-items-center border border-ink bg-paper-light text-2xl">
                      {subject.emoji}
                    </span>
                    <div>
                      <h2 className="font-display text-2xl leading-none">{subject.name}</h2>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                        {items.length} materi
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 max-w-[230px] text-sm leading-6 text-muted">{subject.description}</p>
                </div>

                <div className="border-t border-ink">
                  {items.length === 0 ? (
                    <p className="border-b border-ink/15 px-4 py-8 text-sm text-muted">
                      Belum ada materi untuk mata pelajaran ini.
                    </p>
                  ) : (
                    items.map((material, index) => (
                      <Link
                        key={material.id}
                        href={`/materi/${material.slug}`}
                        className="group grid grid-cols-[28px_1fr_auto] items-center gap-3 border-b border-ink/15 py-5 transition hover:bg-paper-light hover:px-3 sm:grid-cols-[44px_1fr_28px] sm:gap-4"
                      >
                        <span className="font-mono text-[10px] text-muted">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="font-display text-xl leading-tight transition group-hover:text-accent sm:text-2xl">
                            {material.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 max-w-2xl text-sm leading-6 text-muted">
                            {material.summary}
                          </p>
                        </div>
                        <span className="justify-self-end font-mono text-sm text-muted transition group-hover:-translate-y-0.5 group-hover:text-accent">
                          ↗
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
