"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/admin";
import { parseUploadSoalJson } from "@/lib/question-import";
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

export async function importQuestionsAction(
  quizId: string,
  rawPayload: unknown,
): Promise<{ ok: boolean; message: string }> {
  try {
    await assertAdmin();

    const cleanQuizId = quizId.trim();
    if (!cleanQuizId) {
      return { ok: false, message: "ID paket latihan tidak valid." };
    }

    const parsed = parseUploadSoalJson(rawPayload);
    if (parsed.fatalError) {
      return { ok: false, message: parsed.fatalError };
    }
    if (parsed.invalidItems.length > 0) {
      const first = parsed.invalidItems[0];
      return {
        ok: false,
        message: `Terdapat ${parsed.invalidItems.length} soal tidak valid (Nomor ${first.nomor}: ${first.reason}).`,
      };
    }
    if (parsed.validQuestions.length === 0) {
      return { ok: false, message: "Tidak ada soal pilihan ganda yang dapat diimpor." };
    }

    const supabase = await createClient();

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("id")
      .eq("id", cleanQuizId)
      .maybeSingle();
    if (quizError) throw quizError;
    if (!quiz) {
      return { ok: false, message: "Paket latihan tidak ditemukan." };
    }

    const { data: latestQuestion, error: latestError } = await supabase
      .from("questions")
      .select("sort_order")
      .eq("quiz_id", cleanQuizId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (latestError) throw latestError;

    const baseSortOrder = latestQuestion ? latestQuestion.sort_order + 1 : 1;

    const questionRows = parsed.validQuestions.map((question, index) => ({
      id: crypto.randomUUID(),
      quiz_id: cleanQuizId,
      prompt: question.prompt,
      explanation: question.explanation,
      sort_order: baseSortOrder + index,
    }));

    const { error: questionError } = await supabase.from("questions").insert(questionRows);
    if (questionError) throw questionError;

    const optionRows = parsed.validQuestions.flatMap((question, index) =>
      question.options.map((option) => ({
        question_id: questionRows[index].id,
        label: option.label,
        content: option.content,
        is_correct: option.is_correct,
        sort_order: option.sort_order,
      })),
    );

    const { error: optionError } = await supabase.from("question_options").insert(optionRows);
    if (optionError) {
      // Hapus soal yang baru dimasukkan agar tidak ada soal yatim tanpa opsi.
      await supabase
        .from("questions")
        .delete()
        .in(
          "id",
          questionRows.map((row) => row.id),
        );
      throw optionError;
    }

    revalidatePath(`/admin/latihan/${cleanQuizId}`);
    revalidatePath("/admin/latihan");
    revalidatePath("/latihan");

    const skippedNote =
      parsed.essayCount > 0 ? ` (${parsed.essayCount} soal essay dilewati)` : "";
    return {
      ok: true,
      message: `${parsed.validQuestions.length} soal berhasil diimpor${skippedNote}.`,
    };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
