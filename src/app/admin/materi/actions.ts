"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { checkboxField, errorMessage, slugField, textField } from "@/lib/utils";

function redirectWith(key: "success" | "error", message: string) {
  redirect(`/admin/materi?${key}=${encodeURIComponent(message)}`);
}

function readMaterialInput(formData: FormData) {
  const subjectId = textField(formData, "subject_id", { required: true });
  const title = textField(formData, "title", { required: true, max: 200 });
  return {
    subject_id: subjectId,
    title,
    slug: slugField(formData, "slug", title),
    summary: textField(formData, "summary", { max: 500 }),
    content: textField(formData, "content", { max: 30000 }),
    emoji: textField(formData, "emoji", { max: 8 }) || "📝",
    sort_order: Number(textField(formData, "sort_order") || 0),
    is_published: checkboxField(formData, "is_published"),
  };
}

function validate(input: ReturnType<typeof readMaterialInput>) {
  if (!Number.isInteger(input.sort_order) || input.sort_order < 0) {
    throw new Error("Urutan tidak valid.");
  }
  if (!input.content) throw new Error("Isi materi wajib diisi.");
}

export async function createMaterialAction(formData: FormData) {
  let message = "Materi berhasil ditambahkan.";
  let ok = true;
  try {
    const user = await assertAdmin();
    const input = readMaterialInput(formData);
    validate(input);
    const supabase = await createClient();
    const { error } = await supabase
      .from("materials")
      .insert({ ...input, created_by: user.id });
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath("/admin/materi");
  revalidatePath("/materi");
  redirectWith(ok ? "success" : "error", message);
}

export async function updateMaterialAction(formData: FormData) {
  let message = "Materi berhasil diperbarui.";
  let ok = true;
  try {
    await assertAdmin();
    const id = textField(formData, "id", { required: true });
    const input = readMaterialInput(formData);
    validate(input);
    const supabase = await createClient();
    const { error } = await supabase.from("materials").update(input).eq("id", id);
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath("/admin/materi");
  revalidatePath("/materi");
  redirectWith(ok ? "success" : "error", message);
}

export async function deleteMaterialAction(formData: FormData) {
  let message = "Materi dihapus.";
  let ok = true;
  try {
    await assertAdmin();
    const id = textField(formData, "id", { required: true });
    const supabase = await createClient();
    const { error } = await supabase.from("materials").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath("/admin/materi");
  revalidatePath("/materi");
  redirectWith(ok ? "success" : "error", message);
}
