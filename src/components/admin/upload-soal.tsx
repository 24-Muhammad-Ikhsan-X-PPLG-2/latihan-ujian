"use client";

import { useRouter } from "next/navigation";
import { type ChangeEvent, useEffect, useRef, useState, useTransition } from "react";
import { importQuestionsAction } from "@/app/admin/latihan/actions";
import { type ParsedUploadResult, parseUploadSoalJson } from "@/lib/question-import";

type Props = {
  quizId: string;
};

export default function UploadSoal({ quizId }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [rawJson, setRawJson] = useState<unknown>(null);
  const [parsed, setParsed] = useState<ParsedUploadResult | null>(null);
  const [fileName, setFileName] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function closeModal() {
    if (isPending) return;
    setModalOpen(false);
    setRawJson(null);
    setParsed(null);
    setFileName("");
    setParseError(null);
    setSubmitError(null);
  }

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        setModalOpen(false);
        setRawJson(null);
        setParsed(null);
        setFileName("");
        setParseError(null);
        setSubmitError(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, isPending]);

  async function handleChangeFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset input agar file yang sama bisa dipilih ulang setelah diedit.
    event.target.value = "";
    if (!file) return;

    setFileName(file.name);
    setParseError(null);
    setSubmitError(null);

    try {
      const text = await file.text();
      const json: unknown = JSON.parse(text);
      const result = parseUploadSoalJson(json);
      setRawJson(json);
      setParsed(result);
      setModalOpen(true);
    } catch {
      setRawJson(null);
      setParsed(null);
      setParseError("File bukan JSON yang valid. Periksa kembali tanda koma atau tanda kutip.");
      setModalOpen(true);
    }
  }

  function handleImport() {
    if (!rawJson || !parsed || parsed.fatalError || parsed.invalidItems.length > 0) return;

    setSubmitError(null);
    startTransition(async () => {
      const result = await importQuestionsAction(quizId, rawJson);
      if (!result.ok) {
        setSubmitError(result.message);
        return;
      }

      setModalOpen(false);
      setRawJson(null);
      setParsed(null);
      setFileName("");
      router.replace(`/admin/latihan/${quizId}?success=${encodeURIComponent(result.message)}`);
      router.refresh();
    });
  }

  const canImport =
    Boolean(parsed) &&
    !parsed?.fatalError &&
    parsed?.invalidItems.length === 0 &&
    (parsed?.validQuestions.length ?? 0) > 0;

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        id="upload-soal"
        name="upload-soal"
        accept="application/json,.json"
        className="hidden"
        onChange={handleChangeFile}
      />

      <label htmlFor="upload-soal" className="btn btn-ghost btn-sm cursor-pointer shrink-0">
        Upload JSON
      </label>

      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-soal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col border border-ink bg-paper-light shadow-[8px_8px_0_0_#171410]">
            <div className="flex items-start justify-between gap-4 border-b border-ink/15 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="eyebrow">Impor soal</p>
                <h3 id="upload-soal-title" className="mt-1 truncate font-display text-2xl leading-none">
                  {parsed?.judul || fileName || "Pratinjau Upload JSON"}
                </h3>
                <p className="mt-1.5 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  Berkas: {fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={isPending}
                aria-label="Tutup"
                className="btn btn-ghost btn-sm shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
              {parseError || parsed?.fatalError ? (
                <div className="space-y-3">
                  <div className="border border-accent/30 bg-accent-soft p-4 font-mono text-[11px] leading-6 text-accent">
                    {parseError ?? parsed?.fatalError}
                  </div>
                  <div className="border border-ink/15 bg-paper p-4">
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                      Contoh format JSON yang didukung
                    </p>
                    <pre className="mt-2 overflow-x-auto font-mono text-[10px] leading-5 text-ink-soft">
{`{
  "judul": "Latihan HTML & CSS",
  "pilihan_ganda": [
    {
      "nomor": 1,
      "pertanyaan": "Tag HTML untuk paragraf adalah ...",
      "pilihan": { "A": "<p>", "B": "<br>", "C": "<div>", "D": "<span>" },
      "jawaban": "A",
      "pembahasan": "Tag <p> digunakan untuk membuat paragraf."
    }
  ]
}`}
                    </pre>
                  </div>
                </div>
              ) : null}

              {parsed && !parsed.fatalError ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <span className="badge badge-live">
                      {parsed.validQuestions.length} pilihan ganda valid
                    </span>
                    {parsed.invalidItems.length > 0 ? (
                      <span className="badge border-accent/40 bg-accent-soft text-accent">
                        {parsed.invalidItems.length} soal tidak valid
                      </span>
                    ) : null}
                    {parsed.essayCount > 0 ? (
                      <span className="badge badge-draft">
                        {parsed.essayCount} essay dilewati
                      </span>
                    ) : null}
                  </div>

                  {parsed.essayCount > 0 ? (
                    <p className="border-l-2 border-highlight bg-paper px-3 py-2 font-mono text-[10px] leading-5 text-ink-soft">
                      Catatan: Sistem latihan saat ini hanya mendukung pilihan ganda. Soal essay pada
                      file JSON akan dilewati.
                    </p>
                  ) : null}

                  {parsed.invalidItems.length > 0 ? (
                    <div className="border border-accent/30 bg-accent-soft p-4">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                        Perbaiki item berikut sebelum mengimpor:
                      </p>
                      <ul className="mt-2 space-y-1 font-mono text-[10px] leading-5 text-accent">
                        {parsed.invalidItems.map((item) => (
                          <li key={item.index}>
                            • Nomor {item.nomor}: {item.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {parsed.validQuestions.length > 0 ? (
                    <div className="space-y-3">
                      {parsed.validQuestions.map((question, index) => (
                        <div key={index} className="border border-ink/15 bg-paper p-3.5">
                          <div className="flex items-start gap-2.5">
                            <span className="grid h-6 w-6 shrink-0 place-items-center border border-ink/20 font-mono text-[10px] text-ink-soft">
                              {String(question.nomor).padStart(2, "0")}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium leading-6 text-ink">
                                {question.prompt}
                              </p>
                              <ul className="mt-2 space-y-1 font-mono text-[10px] leading-5 text-ink-soft">
                                {question.options.map((option) => (
                                  <li
                                    key={option.label}
                                    className={
                                      option.is_correct ? "font-semibold text-moss" : ""
                                    }
                                  >
                                    {option.label}. {option.content}
                                    {option.is_correct ? " ✓" : ""}
                                  </li>
                                ))}
                              </ul>
                              {question.explanation ? (
                                <p className="mt-2 border-l-2 border-highlight bg-paper-light px-2.5 py-1.5 text-xs leading-5 text-ink-soft">
                                  {question.explanation}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </>
              ) : null}

              {submitError ? (
                <p className="border border-accent/30 bg-accent-soft px-3 py-2 font-mono text-[10px] leading-5 text-accent">
                  {submitError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 bg-paper px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isPending}
                className="btn btn-ghost btn-sm"
              >
                Pilih file lain
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isPending}
                  className="btn btn-outline btn-sm"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleImport}
                  disabled={!canImport || isPending}
                  className="btn btn-accent btn-sm disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {isPending
                    ? "Mengimpor..."
                    : `Import ${parsed?.validQuestions.length ?? 0} soal`}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
