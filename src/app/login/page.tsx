import Link from "next/link";
import { LoginForm } from "./login-form";
import { getAdminUser } from "@/lib/admin";
import { redirect } from "next/navigation";

export const metadata = { title: "Masuk Admin" };

export default async function LoginPage() {
  const user = await getAdminUser();
  if (user) {
    redirect("/admin");
  }
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
        <div>
          <p className="eyebrow">04 — Ruang guru</p>
          <h1 className="mt-5 font-display text-[clamp(3.25rem,7vw,6rem)] leading-[0.86] tracking-[-0.03em]">
            Kelola
            <br />
            materi & soal.
            <br />
            <span className="italic text-accent">Dengan rapi.</span>
          </h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-ink-soft">
            Masuk menggunakan akun admin yang sudah terdaftar di Supabase Auth
            dan tabel{" "}
            <code className="border border-ink/15 bg-paper-light px-1.5 py-0.5 font-mono text-xs">
              admin_users
            </code>
            . Hanya akun terdaftar yang bisa menambah atau mengubah data.
          </p>

          <div className="mt-8 max-w-md border border-ink/15 bg-paper-light p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Catatan akses
              </p>
              <span className="stamp">Siswa bebas</span>
            </div>
            <p className="mt-3 font-display text-2xl leading-snug">
              Siswa tidak perlu login untuk membaca materi dan latihan.
            </p>
            <Link
              href="/"
              className="link-line mt-4 inline-block font-mono text-[9px] uppercase tracking-[0.16em] text-ink-soft"
            >
              ← Kembali ke beranda
            </Link>
          </div>
        </div>

        <div className="relative border border-ink bg-paper-light p-6 shadow-[8px_8px_0_0_#171410] sm:p-9">
          <span className="absolute -right-3 -top-3 border border-ink bg-highlight px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.18em]">
            Admin only
          </span>
          <p className="eyebrow">Formulir masuk</p>
          <h2 className="mt-2 font-display text-3xl leading-none">
            Masuk sebagai admin
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Gunakan email dan kata sandi yang sudah didaftarkan.
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
