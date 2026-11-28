"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { errorMessage, slugField, textField } from "@/lib/utils";

function redirectWith(key: "success" | "error", message: string) {
  redirect(`/admin/mapel?${key}=${encodeURIComponent(message)}`);
}

export async function createSubjectAction(formData: FormData) {
  let message = "Mata pelajaran berhasil ditambahkan.";
  let ok = true;
  try {
    await assertAdmin();
    const name = textField(formData, "name", { required: true, max: 120 });
    const slug = slugField(formData, "slug", name);
    const description = textField(formData, "description", { max: 300 });
    const emoji = textField(formData, "emoji", { max: 8 }) || "📘";
    const sortOrder = Number(textField(formData, "sort_order") || 0);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) throw new Error("Urutan tidak valid.");

    const supabase = await createClient();
    const { error } = await supabase.from("subjects").insert({
      name,
      slug,
      description,
      emoji,
      sort_order: sortOrder,
    });
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath("/admin/mapel");
  revalidatePath("/materi");
  redirectWith(ok ? "success" : "error", message);
}

export async function deleteSubjectAction(formData: FormData) {
  let message = "Mata pelajaran dihapus.";
  let ok = true;
  try {
    await assertAdmin();
    const id = textField(formData, "id", { required: true });
    const supabase = await createClient();
    const { error } = await supabase.from("subjects").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    ok = false;
    message = errorMessage(error);
  }

  revalidatePath("/admin/mapel");
  revalidatePath("/materi");
  redirectWith(ok ? "success" : "error", message);
}
