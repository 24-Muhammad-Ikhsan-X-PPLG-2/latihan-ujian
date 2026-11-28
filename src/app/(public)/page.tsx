import Link from "next/link";
import { SetupNotice } from "@/components/setup-notice";
import { getPublishedMaterials, getPublishedQuizzes, getSubjects } from "@/lib/data";

export default async function HomePage() {
  let subjects: Awaited<ReturnType<typeof getSubjects>> = [];
  let materials: Awaited<ReturnType<typeof getPublishedMaterials>> = [];
  let quizzes: Awaited<ReturnType<typeof getPublishedQuizzes>> = [];
  let setupError: string | null = null;

  try {
    [subjects, materials, quizzes] = await Promise.all([
      getSubjects(),
      getPublishedMaterials(),
      getPublishedQuizzes(),
    ]);
  } catch (error) {
    setupError = error instanceof Error ? error.message : "Unknown error";
  }

  const stats = [
    { label: "Mata pelajaran", value: subjects.length, note: "dari kelas XI" },
    { label: "Materi tersedia", value: materials.length, note: "siap dibaca" },
    { label: "Paket latihan", value: quizzes.length, note: "bisa dikerjakan" },
  ];

  return (
    <div>
      {/* Hero — seperti halaman pembuka buku catatan */}
      <section className="border-b border-ink/15">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="grid gap-12 py-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16 lg:py-20">
            <div>
              <p className="eyebrow">01 — Ruang belajar · XI PPLG 2</p>
              <h1 className="mt-6 font-display text-[clamp(4rem,10vw,8.5rem)] leading-[0.82] tracking-[-0.04em] text-ink">
                Baca.
                <br />
                Latih.
                <br />
                <span className="italic text-accent">Ulangi.</span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-8 text-ink-soft sm:text-lg">
                Tempat siswa kelas XI PPLG 2 membaca materi dan menguji pemahaman lewat latihan
                soal. Tanpa akun, tanpa basa-basi — langsung mulai.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="/latihan" className="btn btn-accent">
                  Mulai latihan <span aria-hidden>→</span>
                </Link>
                <Link href="/materi" className="btn btn-outline">
                  Baca materi
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                <span>● Tanpa akun</span>
                <span>● Gratis</span>
                <span>● Langsung mulai</span>
              </div>
            </div>

            <aside className="relative self-start border border-ink bg-paper-light p-6 shadow-[8px_8px_0_0_#171410] lg:mt-10">
              <span className="absolute -right-4 -top-4 grid h-10 w-10 place-items-center border border-ink bg-highlight font-display text-2xl italic">
                *
              </span>
              <div className="flex items-start justify-between gap-4">
                <p className="eyebrow">Indeks konten</p>
                <span className="stamp">Akses terbuka</span>
              </div>
              <dl className="mt-6 divide-y divide-ink/10 border-t border-ink/10">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex items-end justify-between gap-4 py-4">
                    <div>
                      <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                        {stat.label}
                      </dt>
                      <dd className="mt-1 text-xs text-ink-soft">{stat.note}</dd>
                    </div>
                    <dd className="font-display text-5xl leading-none text-ink">
                      {String(stat.value).padStart(2, "0")}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 border-t border-ink/10 pt-4">
                <p className="font-display text-2xl italic leading-snug text-ink">
                  “Sedikit demi sedikit, asal tidak berhenti.”
                </p>
                <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
                  Catatan pinggir — PPLG 2
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Materi */}
      <section className="border-b border-ink/15">
        <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">02 — Bacaan</p>
              <h2 className="mt-3 font-display text-4xl leading-none sm:text-5xl">Materi pilihan</h2>
            </div>
            <Link
              href="/materi"
              className="link-line self-start font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition hover:text-accent sm:self-auto"
            >
              Lihat semua materi →
            </Link>
          </div>

          {setupError ? (
            <div className="mt-8">
              <SetupNotice message={setupError} />
            </div>
          ) : null}

          {materials.length === 0 && !setupError ? (
            <p className="mt-8 border border-dashed border-ink/20 bg-paper-light px-5 py-10 text-center text-sm text-muted">
              Belum ada materi yang dipublikasikan.
            </p>
          ) : (
            <div className="mt-9 border-t border-ink">
              {materials.slice(0, 4).map((material, index) => (
                <Link
                  key={material.id}
                  href={`/materi/${material.slug}`}
                  className="group grid grid-cols-[28px_1fr_auto] items-center gap-3 border-b border-ink/15 py-5 transition hover:bg-paper-light hover:px-3 sm:grid-cols-[44px_1fr_170px_28px] sm:gap-4"
                >
                  <span className="font-mono text-[10px] tracking-wider text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl leading-tight text-ink transition group-hover:text-accent sm:text-2xl">
                      {material.title}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-sm text-muted">{material.summary}</p>
                  </div>
                  <span className="hidden justify-self-start border border-ink/15 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-ink-soft sm:inline-flex">
                    {material.subjects?.name ?? "Umum"}
                  </span>
                  <span className="justify-self-end font-mono text-sm text-muted transition group-hover:-translate-y-0.5 group-hover:text-accent">
                    ↗
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latihan */}
      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-paper/45">03 — Latihan</p>
              <h2 className="mt-3 font-display text-4xl leading-none sm:text-5xl">
                Uji pemahaman. <span className="italic text-highlight">Bukan hafalan.</span>
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-paper/55">
              Pilih paket, isi nama, jawab semua soal. Skor dan pembahasan muncul seketika.
            </p>
          </div>

          {quizzes.length === 0 ? (
            <p className="mt-9 border border-dashed border-paper/25 px-5 py-10 text-center text-sm text-paper/50">
              Belum ada paket latihan yang dipublikasikan.
            </p>
          ) : (
            <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_260px]">
              <div className="border-t border-paper/20">
                {quizzes.slice(0, 4).map((quiz, index) => (
                  <Link
                    key={quiz.id}
                    href={`/latihan/${quiz.slug}`}
                    className="group grid grid-cols-[28px_1fr_auto] items-center gap-3 border-b border-paper/15 py-5 transition hover:bg-paper/5 hover:px-3 sm:grid-cols-[44px_1fr_90px_28px] sm:gap-4"
                  >
                    <span className="font-mono text-[10px] tracking-wider text-paper/40">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-highlight/70">
                        {quiz.subjects?.name ?? "Umum"}
                      </p>
                      <h3 className="mt-1 font-display text-xl leading-tight transition group-hover:text-highlight sm:text-2xl">
                        {quiz.title}
                      </h3>
                    </div>
                    <span className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-paper/45 sm:block">
                      KKM {quiz.passing_score}
                    </span>
                    <span className="justify-self-end font-mono text-sm text-paper/50 transition group-hover:-translate-y-0.5 group-hover:text-highlight">
                      ↗
                    </span>
                  </Link>
                ))}
              </div>
              <aside className="border border-paper/20 p-5">
                <p className="font-display text-2xl italic leading-tight text-paper">
                  Kerjakan berulang sampai polanya terlihat.
                </p>
                <p className="mt-3 text-xs leading-6 text-paper/50">
                  Tidak ada nilai yang dihakimi. Setiap percobaan adalah latihan.
                </p>
                <Link href="/latihan" className="btn btn-accent mt-6 w-full">
                  Semua latihan →
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Ruang admin */}
      <section className="border-b border-ink/15">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="eyebrow">04 — Ruang guru</p>
            <h2 className="mt-2 font-display text-3xl leading-none">Kelola materi & soal.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Masuk untuk menambah bacaan, paket latihan, dan soal. Siswa tetap bebas belajar tanpa
              akun.
            </p>
          </div>
          <Link href="/login" className="btn btn-outline shrink-0 self-start sm:self-auto">
            Masuk sebagai admin
          </Link>
        </div>
      </section>
    </div>
  );
}
