import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Satu pengecekan per request, dipakai ulang oleh layout/halaman/action.
export const getAdminUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  return data ? user : null;
});

export async function requireAdmin(): Promise<User> {
  const user = await getAdminUser();
  if (!user) redirect("/login");
  return user;
}

export async function assertAdmin(): Promise<User> {
  const user = await getAdminUser();
  if (!user) throw new Error("Akses ditolak. Silakan masuk sebagai admin.");
  return user;
}
