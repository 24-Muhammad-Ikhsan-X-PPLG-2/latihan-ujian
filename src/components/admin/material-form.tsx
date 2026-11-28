import { SubmitButton } from "@/components/confirm-button";
import type { Material, Subject } from "@/lib/types";

type Props = {
  subjects: Subject[];
  action: (formData: FormData) => Promise<void> | void;
  material?: Material | null;
  submitLabel: string;
};

export function MaterialForm({ subjects, action, material, submitLabel }: Props) {
  return (
    <form action={action} className="space-y-5">
      {material ? <input type="hidden" name="id" value={material.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="label">
            Judul materi
          </label>
          <input
            id="title"
            name="title"
            required
            maxLength={200}
            defaultValue={material?.title}
            placeholder="Contoh: Dasar HTML & CSS"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="subject_id" className="label">
            Mata pelajaran
          </label>
          <select
            id="subject_id"
            name="subject_id"
            required
            defaultValue={material?.subject_id ?? ""}
            className="field"
          >
            <option value="" disabled>
              Pilih mata pelajaran
            </option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.emoji} {subject.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="slug" className="label">
            Slug <span className="font-normal normal-case tracking-normal text-muted">(otomatis jika kosong)</span>
          </label>
          <input id="slug" name="slug" defaultValue={material?.slug} placeholder="dasar-html-css" className="field" />
        </div>
        <div>
          <label htmlFor="emoji" className="label">
            Emoji
          </label>
          <input id="emoji" name="emoji" maxLength={8} defaultValue={material?.emoji ?? "📝"} className="field" />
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
            defaultValue={material?.sort_order ?? 0}
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="summary" className="label">
          Ringkasan singkat
        </label>
        <textarea
          id="summary"
          name="summary"
          rows={2}
          maxLength={500}
          defaultValue={material?.summary}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="content" className="label">
          Isi materi
        </label>
        <p className="mb-2 font-mono text-[9px] leading-5 text-muted">
          Pisahkan paragraf dengan baris kosong. Awali dengan <code>## </code> untuk subjudul dan{" "}
          <code>- </code> untuk daftar. Bungkus <code>`kode`</code> untuk kode inline.
        </p>
        <textarea
          id="content"
          name="content"
          rows={16}
          required
          maxLength={30000}
          defaultValue={material?.content}
          className="field font-mono text-xs leading-6"
        />
      </div>

      <label className="flex items-start gap-3 border border-ink/15 bg-paper px-4 py-3 text-sm font-medium text-ink-soft">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={material?.is_published ?? false}
          className="mt-0.5 h-4 w-4 accent-[#cf4a25]"
        />
        <span>
          Publikasikan
          <span className="block font-mono text-[9px] font-normal uppercase tracking-[0.12em] text-muted">
            Langsung bisa dibaca siswa
          </span>
        </span>
      </label>

      <SubmitButton label={submitLabel} className="btn btn-accent" />
    </form>
  );
}
