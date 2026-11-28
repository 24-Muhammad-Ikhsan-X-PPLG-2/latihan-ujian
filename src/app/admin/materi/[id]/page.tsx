import Link from "next/link";
import { notFound } from "next/navigation";
import { MaterialForm } from "@/components/admin/material-form";
import { SetupNotice } from "@/components/setup-notice";
import { getAdminMaterial, getAdminSubjects } from "@/lib/data";
import { updateMaterialAction } from "../actions";

export const metadata = { title: "Edit Materi" };

export default async function EditMaterialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let material: Awaited<ReturnType<typeof getAdminMaterial>> = null;
  let subjects: Awaited<ReturnType<typeof getAdminSubjects>> = [];
  let setupError: string | null = null;
  try {
    [material, subjects] = await Promise.all([getAdminMaterial(id), getAdminSubjects()]);
  } catch (caught) {
    setupError = caught instanceof Error ? caught.message : "Unknown error";
  }

  if (setupError) {
    return (
      <div className="max-w-3xl">
        <SetupNotice message={setupError} />
      </div>
    );
  }
  if (!material) notFound();

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/materi"
        className="link-line font-mono text-[9px] uppercase tracking-[0.16em] text-muted hover:text-ink"
      >
        ← Kembali ke daftar materi
      </Link>
      <div className="mt-5 border-b border-ink/15 pb-5">
        <p className="eyebrow">Perbarui materi</p>
        <h1 className="mt-2 font-display text-4xl leading-none">Edit Materi</h1>
        <p className="mt-2 text-sm text-muted">Perubahan tampil setelah disimpan.</p>
      </div>

      <div className="panel mt-6 p-5 sm:p-7">
        <MaterialForm
          subjects={subjects}
          action={updateMaterialAction}
          material={material}
          submitLabel="Simpan perubahan"
        />
      </div>
    </div>
  );
}
