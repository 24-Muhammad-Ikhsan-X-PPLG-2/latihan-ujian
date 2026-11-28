import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { SetupNotice } from "@/components/setup-notice";
import { getMaterialBySlug, getPublishedQuizzes } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import remarkGfm from "remark-gfm";

export default async function MaterialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let material: Awaited<ReturnType<typeof getMaterialBySlug>> = null;
  let quizzes: Awaited<ReturnType<typeof getPublishedQuizzes>> = [];
  let setupError: string | null = null;

  try {
    [material, quizzes] = await Promise.all([
      getMaterialBySlug(slug),
      getPublishedQuizzes(),
    ]);
  } catch (error) {
    setupError = error instanceof Error ? error.message : "Unknown error";
  }

  if (setupError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <SetupNotice message={setupError} />
      </div>
    );
  }
  if (!material) notFound();

  const related = quizzes.filter(
    (quiz) => quiz.subject_id === material.subject_id,
  );
  const readingMinutes = Math.max(
    1,
    Math.ceil(material.content.split(/\s+/).filter(Boolean).length / 180),
  );

  return (
    <div>
      <section className="border-b border-ink/15">
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14">
          <Link
            href="/materi"
            className="link-line inline-block font-mono text-[9px] uppercase tracking-[0.18em] text-muted hover:text-ink"
          >
            ← Kembali ke perpustakaan
          </Link>

          <div className="mt-7 flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            <span className="border border-ink/20 px-2 py-1 text-ink-soft">
              {material.subjects?.emoji ?? "📘"}{" "}
              {material.subjects?.name ?? "Umum"}
            </span>
            <span>Materi bacaan</span>
            <span aria-hidden>·</span>
            <span>± {readingMinutes} menit baca</span>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px] lg:items-end">
            <h1 className="max-w-4xl font-display text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.9] tracking-[-0.03em]">
              {material.title}
            </h1>
            <div className="border-l border-ink/15 pl-5">
              <p className="text-sm leading-7 text-ink-soft">
                {material.summary}
              </p>
              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                {formatDate(material.created_at)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[180px_1fr] lg:gap-12">
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <div className="border-t border-ink pt-4">
              <p className="eyebrow">Catatan</p>
              <p className="mt-3 font-display text-2xl italic leading-tight">
                Baca pelan-pelan. Tidak perlu buru-buru.
              </p>
            </div>
            <dl className="mt-6 space-y-3 border-t border-ink/15 pt-4 font-mono text-[9px] uppercase tracking-[0.14em]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Mapel</dt>
                <dd className="text-right text-ink-soft">
                  {material.subjects?.name ?? "Umum"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Jenis</dt>
                <dd className="text-ink-soft">Bacaan</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Estimasi</dt>
                <dd className="text-ink-soft">{readingMinutes} menit</dd>
              </div>
            </dl>
            <span className="stamp mt-6 inline-flex">Baca dulu</span>
          </aside>

          <article className="border border-ink/15 bg-paper-light px-5 py-8 sm:px-9 sm:py-11 prose prose-neutral max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {material.content}
            </ReactMarkdown>
          </article>
        </div>

        {related.length > 0 ? (
          <section className="mt-10 bg-ink px-6 py-8 text-paper sm:px-9">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-paper/45">Langkah berikutnya</p>
                <h2 className="mt-2 font-display text-3xl leading-none sm:text-4xl">
                  Sudah paham?{" "}
                  <span className="italic text-highlight">Uji sekarang.</span>
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {related.map((quiz) => (
                  <Link
                    key={quiz.id}
                    href={`/latihan/${quiz.slug}`}
                    className="btn btn-accent"
                  >
                    {quiz.title} →
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
