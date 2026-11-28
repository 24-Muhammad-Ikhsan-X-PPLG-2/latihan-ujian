import { SubmitButton } from "@/components/confirm-button";
import type { Quiz, Subject } from "@/lib/types";

type Props = {
  subjects: Subject[];
  action: (formData: FormData) => Promise<void> | void;
  quiz?: Quiz | null;
  submitLabel: string;
};

export function QuizForm({ subjects, action, quiz, submitLabel }: Props) {
  return (
    <form action={action} className="space-y-5">
      {quiz ? <input type="hidden" name="id" value={quiz.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="label">
            Judul paket latihan
          </label>
          <input
            id="title"
            name="title"
            required
            maxLength={200}
            defaultValue={quiz?.title}
            placeholder="Contoh: Latihan HTML & CSS"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="subject_id" className="label">
            Mata pelajaran
          </label>
          <select id="subject_id" name="subject_id" defaultValue={quiz?.subject_id ?? ""} className="field">
            <option value="">Tanpa mapel</option>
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
          <input id="slug" name="slug" defaultValue={quiz?.slug} className="field" />
        </div>
        <div>
          <label htmlFor="passing_score" className="label">
            KKM (0-100)
          </label>
          <input
            id="passing_score"
            name="passing_score"
            type="number"
            min={0}
            max={100}
            defaultValue={quiz?.passing_score ?? 70}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="sort_order" className="label">
            Urutan
          </label>
          <input id="sort_order" name="sort_order" type="number" min={0} defaultValue={0} className="field" />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="label">
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          maxLength={500}
          defaultValue={quiz?.description}
          className="field"
        />
      </div>

      <label className="flex items-start gap-3 border border-ink/15 bg-paper px-4 py-3 text-sm font-medium text-ink-soft">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={quiz?.is_published ?? false}
          className="mt-0.5 h-4 w-4 accent-[#cf4a25]"
        />
        <span>
          Publikasikan
          <span className="block font-mono text-[9px] font-normal uppercase tracking-[0.12em] text-muted">
            Bisa dikerjakan siswa
          </span>
        </span>
      </label>

      <SubmitButton label={submitLabel} className="btn btn-accent" />
    </form>
  );
}
