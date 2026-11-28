import { createClient } from "@/lib/supabase/server";
import type {
  AdminOption,
  AdminQuestion,
  Attempt,
  Material,
  PublicQuestion,
  Quiz,
  Subject,
} from "@/lib/types";

const SUBJECT_FIELDS = "id,name,slug,description,emoji,sort_order";
const QUIZ_FIELDS =
  "id,subject_id,slug,title,description,passing_score,is_published,created_at,subjects(name,slug,emoji)";
const MATERIAL_FIELDS =
  "id,subject_id,slug,title,summary,content,emoji,sort_order,is_published,created_at,subjects(name,slug,emoji)";

export async function getSubjects(): Promise<Subject[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subjects")
    .select(SUBJECT_FIELDS)
    .order("sort_order")
    .order("name");
  if (error) throw error;
  return (data ?? []) as unknown as Subject[];
}

export async function getPublishedMaterials(search?: string): Promise<Material[]> {
  const supabase = await createClient();
  let query = supabase
    .from("materials")
    .select(MATERIAL_FIELDS)
    .eq("is_published", true)
    .order("sort_order")
    .order("title");
  if (search) {
    query = query.or(`title.ilike.%${search}%,summary.ilike.%${search}%`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as Material[];
}

export async function getMaterialBySlug(slug: string): Promise<Material | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("materials")
    .select(MATERIAL_FIELDS)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as unknown as Material | null;
}

export async function getPublishedQuizzes(): Promise<Quiz[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quizzes")
    .select(QUIZ_FIELDS)
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Quiz[];
}

export async function getQuizBySlug(slug: string): Promise<Quiz | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quizzes")
    .select(QUIZ_FIELDS)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as unknown as Quiz | null;
}

export async function getQuestionCountByQuiz(): Promise<Record<string, number>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("questions").select("quiz_id");
  if (error) throw error;
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    counts[row.quiz_id] = (counts[row.quiz_id] ?? 0) + 1;
  }
  return counts;
}

// Jawaban benar SENGAJA tidak diambil di sini agar tidak terkirim ke browser.
export async function getPublicQuestions(quizId: string): Promise<PublicQuestion[]> {
  const supabase = await createClient();
  const { data: questions, error: questionError } = await supabase
    .from("questions")
    .select("id,prompt,explanation,sort_order")
    .eq("quiz_id", quizId)
    .order("sort_order")
    .order("created_at");
  if (questionError) throw questionError;

  const ids = (questions ?? []).map((question) => question.id);
  if (ids.length === 0) return [];

  const { data: options, error: optionError } = await supabase
    .from("question_options")
    .select("id,question_id,label,content,sort_order")
    .in("question_id", ids)
    .order("sort_order");
  if (optionError) throw optionError;

  return (questions ?? []).map((question) => ({
    id: question.id,
    prompt: question.prompt,
    explanation: question.explanation,
    sort_order: question.sort_order,
    options: (options ?? [])
      .filter((option) => option.question_id === question.id)
      .map((option) => ({
        id: option.id,
        label: option.label,
        content: option.content,
        sort_order: option.sort_order,
      })),
  }));
}

// ---------- Data panel admin (tetap diamankan oleh RLS + pengecekan sesi) ----------

export async function getAdminSubjects(): Promise<Subject[]> {
  return getSubjects();
}

export async function getAdminMaterials(): Promise<Material[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("materials")
    .select(MATERIAL_FIELDS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Material[];
}

export async function getAdminMaterial(id: string): Promise<Material | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("materials")
    .select(MATERIAL_FIELDS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as unknown as Material | null;
}

export async function getAdminQuizzes(): Promise<Quiz[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quizzes")
    .select(QUIZ_FIELDS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Quiz[];
}

export async function getAdminQuiz(id: string): Promise<Quiz | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quizzes")
    .select(QUIZ_FIELDS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as unknown as Quiz | null;
}

export async function getAdminQuestions(quizId: string): Promise<AdminQuestion[]> {
  const supabase = await createClient();
  const { data: questions, error: questionError } = await supabase
    .from("questions")
    .select("id,prompt,explanation,sort_order")
    .eq("quiz_id", quizId)
    .order("sort_order")
    .order("created_at");
  if (questionError) throw questionError;

  const ids = (questions ?? []).map((question) => question.id);
  if (ids.length === 0) return [];

  const { data: options, error: optionError } = await supabase
    .from("question_options")
    .select("id,question_id,label,content,is_correct,sort_order")
    .in("question_id", ids)
    .order("sort_order");
  if (optionError) throw optionError;

  return (questions ?? []).map((question) => ({
    id: question.id,
    prompt: question.prompt,
    explanation: question.explanation,
    sort_order: question.sort_order,
    options: (options ?? [])
      .filter((option) => option.question_id === question.id)
      .map((option) => ({
        id: option.id,
        question_id: option.question_id,
        label: option.label,
        content: option.content,
        is_correct: option.is_correct,
        sort_order: option.sort_order,
      })) as AdminOption[],
  }));
}

export async function getRecentAttempts(limit = 10): Promise<Attempt[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("id,quiz_id,participant_name,score,correct_count,total_questions,created_at,quizzes(title,slug)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as Attempt[];
}

export async function getDashboardCounts() {
  const supabase = await createClient();
  const tables = ["subjects", "materials", "quizzes", "questions", "quiz_attempts"] as const;
  const results = await Promise.all(
    tables.map((table) => supabase.from(table).select("id", { count: "exact", head: true })),
  );
  const counts: Record<(typeof tables)[number], number> = {
    subjects: 0,
    materials: 0,
    quizzes: 0,
    questions: 0,
    quiz_attempts: 0,
  };
  tables.forEach((table, index) => {
    counts[table] = results[index].count ?? 0;
  });
  return counts;
}
