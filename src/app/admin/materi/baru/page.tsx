import Link from "next/link";
import { MaterialForm } from "@/components/admin/material-form";
import { SetupNotice } from "@/components/setup-notice";
import { getAdminSubjects } from "@/lib/data";
import { createMaterialAction } from "../actions";

export const metadata = { title: "Tambah Materi" };

export default async function NewMaterialPage() {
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
        href="/admin/materi"
        className="link-line font-mono text-[9px] uppercase tracking-[0.16em] text-muted hover:text-ink"
      >
        ← Kembali ke daftar materi
      </Link>
      <div className="mt-5 border-b border-ink/15 pb-5">
        <p className="eyebrow">Materi baru</p>
        <h1 className="mt-2 font-display text-4xl leading-none">Tambah Materi</h1>
        <p className="mt-2 text-sm text-muted">Tulis dengan bahasa yang mudah dipahami siswa.</p>
      </div>

      {setupError ? (
        <div className="mt-5">
          <SetupNotice message={setupError} />
        </div>
      ) : null}

      <div className="panel mt-6 p-5 sm:p-7">
        <MaterialForm subjects={subjects} action={createMaterialAction} submitLabel="Simpan materi" />
      </div>
    </div>
  );
}
