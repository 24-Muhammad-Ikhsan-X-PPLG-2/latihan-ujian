import Link from "next/link";
import { ConfirmButton } from "@/components/confirm-button";
import { SetupNotice } from "@/components/setup-notice";
import { getAdminMaterials } from "@/lib/data";
import { deleteMaterialAction } from "./actions";

export const metadata = { title: "Kelola Materi" };

export default async function AdminMaterialsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const { success, error } = await searchParams;

  let materials: Awaited<ReturnType<typeof getAdminMaterials>> = [];
  let setupError: string | null = null;
  try {
    materials = await getAdminMaterials();
  } catch (caught) {
    setupError = caught instanceof Error ? caught.message : "Unknown error";
  }

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-ink/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Struktur konten · 02</p>
          <h1 className="mt-2 font-display text-4xl leading-none sm:text-5xl">
            Kelola Materi
          </h1>
          <p className="mt-2 text-sm text-muted">
            Tambah, ubah, atau publikasikan materi belajar.
          </p>
        </div>
        <Link
          href="/admin/materi/baru"
          className="btn btn-accent btn-sm self-start sm:self-auto"
        >
          + Tambah materi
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

      <div className="mt-7 w-full min-w-0 overflow-x-auto border border-ink/15 bg-paper-light">
        {materials.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted">
            Belum ada materi.
          </p>
        ) : (
          <table className="editorial-table min-w-[680px]">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Mapel</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((material) => (
                <tr key={material.id}>
                  <td>
                    <p className="font-medium text-ink">
                      {material.emoji} {material.title}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                      /{material.slug}
                    </p>
                  </td>
                  <td className="text-ink-soft">
                    {material.subjects?.name ?? "-"}
                  </td>
                  <td>
                    <span
                      className={
                        material.is_published
                          ? "badge badge-live"
                          : "badge badge-draft"
                      }
                    >
                      {material.is_published ? "Live" : "Draft"}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/materi/${material.id}`}
                        className="btn btn-ghost btn-sm"
                      >
                        Edit
                      </Link>
                      <form action={deleteMaterialAction}>
                        <input type="hidden" name="id" value={material.id} />
                        <ConfirmButton
                          label="Hapus"
                          confirmText={`Hapus materi "${material.title}"?`}
                          className="btn btn-danger btn-sm"
                        />
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
