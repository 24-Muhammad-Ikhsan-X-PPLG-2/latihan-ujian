import Link from "next/link";
import { SetupNotice } from "@/components/setup-notice";
import { getDashboardCounts, getRecentAttempts } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard Admin" };

export default async function AdminDashboardPage() {
  let counts: Awaited<ReturnType<typeof getDashboardCounts>> | null = null;
  let attempts: Awaited<ReturnType<typeof getRecentAttempts>> = [];
  let setupError: string | null = null;

  try {
    [counts, attempts] = await Promise.all([getDashboardCounts(), getRecentAttempts()]);
  } catch (error) {
    setupError = error instanceof Error ? error.message : "Unknown error";
  }

  const cards = [
    { label: "Mata pelajaran", value: counts?.subjects ?? 0, href: "/admin/mapel", icon: "01" },
    { label: "Materi", value: counts?.materials ?? 0, href: "/admin/materi", icon: "02" },
    { label: "Paket latihan", value: counts?.quizzes ?? 0, href: "/admin/latihan", icon: "03" },
    { label: "Total soal", value: counts?.questions ?? 0, href: "/admin/latihan", icon: "04" },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-ink/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Ringkasan hari ini</p>
          <h1 className="mt-2 font-display text-4xl leading-none sm:text-5xl">Dashboard</h1>
          <p className="mt-2 text-sm text-muted">Konten dan aktivitas latihan siswa.</p>
        </div>
        <Link href="/" target="_blank" className="btn btn-outline btn-sm self-start sm:self-auto">
          Lihat situs siswa ↗
        </Link>
      </div>

      {setupError ? (
        <div className="mt-6">
          <SetupNotice message={setupError} />
        </div>
      ) : null}

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group border border-ink/15 bg-paper-light p-5 transition hover:border-ink hover:shadow-[4px_4px_0_0_#171410]"
          >
            <div className="flex items-start justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                {card.icon}
              </span>
              <span className="font-mono text-sm text-muted transition group-hover:text-accent">
                ↗
              </span>
            </div>
            <p className="mt-6 font-display text-5xl leading-none">{card.value}</p>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-soft">
              {card.label}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="panel min-w-0 p-5 sm:p-6">
          <div className="flex items-end justify-between gap-4 border-b border-ink/15 pb-4">
            <div>
              <p className="eyebrow">Aktivitas</p>
              <h2 className="mt-1 font-display text-3xl leading-none">Latihan terbaru</h2>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              {attempts.length} entri
            </span>
          </div>

          {attempts.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">Belum ada siswa yang mengerjakan latihan.</p>
          ) : (
            <div className="mt-4 w-full overflow-x-auto">
              <table className="editorial-table min-w-[520px]">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Latihan</th>
                    <th>Skor</th>
                    <th>Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((attempt) => (
                    <tr key={attempt.id}>
                      <td className="font-medium text-ink">{attempt.participant_name}</td>
                      <td className="text-ink-soft">{attempt.quizzes?.title ?? "-"}</td>
                      <td>
                        <span className="border border-moss/30 bg-moss/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-moss">
                          {attempt.score}
                        </span>
                      </td>
                      <td className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                        {formatDate(attempt.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel min-w-0 p-5 sm:p-6">
          <p className="eyebrow">Jalan pintas</p>
          <h2 className="mt-1 font-display text-3xl leading-none">Aksi cepat</h2>
          <div className="mt-5 border-t border-ink/15">
            {[
              ["/admin/mapel", "Tambah mata pelajaran", "01"],
              ["/admin/materi", "Tambah materi baru", "02"],
              ["/admin/latihan", "Buat paket latihan", "03"],
            ].map(([href, label, number]) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center gap-3 border-b border-ink/10 py-3.5 text-sm text-ink-soft transition hover:text-accent"
              >
                <span className="font-mono text-[9px] text-muted">{number}</span>
                <span className="font-medium">{label}</span>
                <span className="ml-auto font-mono text-xs transition group-hover:-translate-y-0.5">
                  ↗
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-5 border-l-2 border-highlight bg-paper px-3 py-2.5 font-mono text-[9px] leading-5 text-ink-soft">
            Materi dan soal baru langsung tampil di situs siswa setelah status publikasi aktif.
          </p>
        </section>
      </div>
    </div>
  );
}
