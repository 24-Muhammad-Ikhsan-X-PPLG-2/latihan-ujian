"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { checkboxField, errorMessage, slugField, textField } from "@/lib/utils";

function redirectQuiz(quizId: string, key: "success" | "error", message: string) {
  redirect(`/admin/latihan/${quizId}?${key}=${encodeURIComponent(message)}`);
}

function redirectList(key: "success" | "error", message: string) {
  redirect(`/admin/latihan?${key}=${encodeURIComponent(message)}`);
}

function readQuizInput(formData: FormData) {
  const title = textField(formData, "title", { required: true, max: 200 });
  const passingScore = Number(textField(formData, "passing_score") || 70);
  if (!Number.isInteger(passingScore) || passingScore < 0 || passingScore > 100) {
    throw new Error("KKM harus berupa bilangan 0-100.");
  }
  const sort = Number(textField(formData, "sort_order") || 0);
  if (!Number.isInteger(sort) || sort < 0) throw new Error("Urutan tidak valid.");

  return {
    subject_id: textField(formData, "subject_id") || null,
    title,
    slug: slugField(formData, "slug", title),
    description: textField(formData, "description", { max: 500 }),
    passing_score: passingScore,
    is_published: checkboxField(formData, "is_published"),
  };
}

export async function createQuizAction(formData: FormData) {
  let message = "Paket latihan berhasil dibuat.";
  let ok = true;
  try {
    const user = await assertAdmin();
    const input = readQuizInput(formData);
    const supabase = await createClient();
    const { error } = await supabase.from("quizzes").insert({ ...input, created_by: user.id });
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath("/admin/latihan");
  revalidatePath("/latihan");
  redirectList(ok ? "success" : "error", message);
}

export async function updateQuizAction(formData: FormData) {
  let message = "Paket latihan diperbarui.";
  let ok = true;
  let quizId = "";
  try {
    await assertAdmin();
    quizId = textField(formData, "id", { required: true });
    const input = readQuizInput(formData);
    const supabase = await createClient();
    const { error } = await supabase.from("quizzes").update(input).eq("id", quizId);
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath("/admin/latihan");
  revalidatePath("/latihan");
  if (quizId) redirectQuiz(quizId, ok ? "success" : "error", message);
  redirectList(ok ? "success" : "error", message);
}

export async function deleteQuizAction(formData: FormData) {
  let message = "Paket latihan dihapus.";
  let ok = true;
  try {
    await assertAdmin();
    const id = textField(formData, "id", { required: true });
    const supabase = await createClient();
    const { error } = await supabase.from("quizzes").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath("/admin/latihan");
  revalidatePath("/latihan");
  redirectList(ok ? "success" : "error", message);
}

export async function createQuestionAction(formData: FormData) {
  let quizId = "";
  let message = "Soal berhasil ditambahkan.";
  let ok = true;

  try {
    await assertAdmin();
    quizId = textField(formData, "quiz_id", { required: true });
    const prompt = textField(formData, "prompt", { required: true, max: 1000 });
    const explanation = textField(formData, "explanation", { max: 1000 });
    const correct = textField(formData, "correct", { required: true });
    const labels = ["A", "B", "C", "D"] as const;
    if (!labels.includes(correct as (typeof labels)[number])) {
      throw new Error("Pilih satu jawaban yang benar.");
    }
    const options = labels.map((label, index) => ({
      label,
      content: textField(formData, `option_${label}`, { required: true, max: 500 }),
      is_correct: label === correct,
      sort_order: index + 1,
    }));
    const sortOrder = Number(textField(formData, "sort_order") || 0);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) throw new Error("Urutan tidak valid.");

    const supabase = await createClient();
    const { data: question, error: questionError } = await supabase
      .from("questions")
      .insert({ quiz_id: quizId, prompt, explanation, sort_order: sortOrder })
      .select("id")
      .single();
    if (questionError) throw questionError;

    const { error: optionError } = await supabase.from("question_options").insert(
      options.map((option) => ({ ...option, question_id: question.id })),
    );
    if (optionError) throw optionError;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath(`/admin/latihan/${quizId}`);
  revalidatePath("/latihan");
  if (quizId) redirectQuiz(quizId, ok ? "success" : "error", message);
  redirectList(ok ? "success" : "error", message);
}

export async function deleteQuestionAction(formData: FormData) {
  let quizId = "";
  let message = "Soal dihapus.";
  let ok = true;
  try {
    await assertAdmin();
    quizId = textField(formData, "quiz_id", { required: true });
    const id = textField(formData, "id", { required: true });
    const supabase = await createClient();
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath(`/admin/latihan/${quizId}`);
  revalidatePath("/latihan");
  if (quizId) redirectQuiz(quizId, ok ? "success" : "error", message);
  redirectList(ok ? "success" : "error", message);
}
