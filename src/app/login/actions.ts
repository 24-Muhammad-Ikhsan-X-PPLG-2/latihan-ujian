"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { errorMessage, textField } from "@/lib/utils";

export type LoginState = { error: string | null; email?: string };

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  let email: string;
  let password: string;
  try {
    email = textField(formData, "email", { required: true, max: 200 });
    password = textField(formData, "password", { required: true, max: 200 });
  } catch (error) {
    return { error: errorMessage(error) };
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) {
    return { error: "Email atau kata sandi salah.", email };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Sesi tidak valid. Silakan coba lagi.", email };
  }

  // Akun biasa tidak boleh masuk ke panel admin.
  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    return { error: "Akun ini tidak memiliki akses admin.", email };
  }

  redirect("/admin");
}
