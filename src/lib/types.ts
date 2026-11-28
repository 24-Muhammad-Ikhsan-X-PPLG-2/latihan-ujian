export type Subject = {
  id: string;
  name: string;
  slug: string;
  description: string;
  emoji: string;
  sort_order: number;
};

export type Material = {
  id: string;
  subject_id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  emoji: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  subjects?: Pick<Subject, "name" | "slug" | "emoji"> | null;
};

export type Quiz = {
  id: string;
  subject_id: string | null;
  slug: string;
  title: string;
  description: string;
  passing_score: number;
  is_published: boolean;
  created_at: string;
  subjects?: Pick<Subject, "name" | "slug" | "emoji"> | null;
};

export type PublicOption = {
  id: string;
  label: string;
  content: string;
  sort_order: number;
};

export type PublicQuestion = {
  id: string;
  prompt: string;
  sort_order: number;
  options: PublicOption[];
};

export type AdminOption = PublicOption & { is_correct: boolean };

export type AdminQuestion = {
  id: string;
  prompt: string;
  explanation: string;
  sort_order: number;
  options: AdminOption[];
};

export type Attempt = {
  id: string;
  quiz_id: string;
  participant_name: string;
  score: number;
  correct_count: number;
  total_questions: number;
  created_at: string;
  quizzes?: Pick<Quiz, "title" | "slug"> | null;
};

export interface UploadSoalJSON {
  judul?: string;
  pilihan_ganda: PilihanGanda[];
  essay?: Essay[];
}

export interface PilihanGanda {
  nomor?: number;
  pertanyaan: string;
  pilihan: Pilihan;
  jawaban: string;
  pembahasan?: string;
}

export interface Pilihan {
  A: string;
  B: string;
  C: string;
  D: string;
  E?: string;
}

export interface Essay {
  nomor: number;
  pertanyaan: string;
  pokok_jawaban: string;
  pembahasan: string;
}
