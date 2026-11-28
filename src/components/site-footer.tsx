import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-ink bg-ink text-paper">
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.8fr_0.8fr]">
          <div>
            <p className="eyebrow text-paper/50">Catatan penutup</p>
            <p className="mt-4 max-w-md font-display text-4xl leading-[1.02] sm:text-5xl">
              Belajar dengan sengaja, <span className="italic text-highlight">bukan sekadar selesai.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-7 text-paper/60">
              Ruang kecil untuk membaca ulang, mencoba lagi, dan memahami pelajaran dengan cara
              sendiri. Dibuat untuk kelas XI PPLG 2.
            </p>
          </div>

          <div>
            <p className="eyebrow text-paper/50">Indeks</p>
            <div className="mt-4 space-y-2.5 font-mono text-[11px] uppercase tracking-[0.14em]">
              <Link href="/materi" className="block text-paper/75 transition hover:text-highlight">
                01 — Materi
              </Link>
              <Link href="/latihan" className="block text-paper/75 transition hover:text-highlight">
                02 — Latihan Soal
              </Link>
              <Link href="/login" className="block text-paper/75 transition hover:text-highlight">
                03 — Ruang Admin
              </Link>
            </div>
          </div>

          <div>
            <p className="eyebrow text-paper/50">Colophon</p>
            <p className="mt-4 text-xs leading-6 text-paper/55">
              Tipografi: Instrument Serif, Geist, dan Geist Mono. Warna diambil dari kertas, tinta,
              dan penanda spidol.
            </p>
            <p className="mt-4 inline-flex border border-paper/20 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-paper/60">
              Edisi 2026 / 2027
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-paper/15">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-4 font-mono text-[9px] uppercase tracking-[0.18em] text-paper/40 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© XI PPLG 2 · Latihan UAS</span>
          <span>Dibuat untuk belajar bersama</span>
        </div>
      </div>
    </footer>
  );
}
