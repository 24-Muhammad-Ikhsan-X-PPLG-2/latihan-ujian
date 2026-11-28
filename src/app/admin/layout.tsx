import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { logoutAction } from "./actions";

// Panel admin bergantung pada sesi/cookie, jadi dirender saat request.
export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="min-h-screen bg-paper">
      <aside className="border-b border-paper/15 bg-ink text-paper lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-64 lg:border-b-0 lg:border-r lg:border-paper/10">
        <div className="flex items-center justify-between gap-3 px-4 py-5 lg:block">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center border border-paper/30 bg-accent font-display text-xl italic leading-none text-white">
              A
            </span>
            <span className="leading-none">
              <span className="block font-display text-2xl">
                Panel<span className="italic text-highlight">/</span>Admin
              </span>
              <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.22em] text-paper/40">
                XI PPLG 2
              </span>
            </span>
          </Link>
          <div className="hidden border-t border-paper/15 pt-4 lg:mt-6 lg:block">
            <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-paper/35">
              Masuk sebagai
            </p>
            <p className="mt-1 truncate font-mono text-[10px] text-paper/70">{user.email}</p>
          </div>
        </div>

        <AdminNav />

        <div className="hidden px-4 pb-6 pt-5 lg:block">
          <form action={logoutAction} className="border-t border-paper/15 pt-4">
            <button
              type="submit"
              className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/45 transition hover:text-accent"
            >
              ← Keluar dari panel
            </button>
          </form>
          <Link
            href="/"
            className="mt-3 block font-mono text-[9px] uppercase tracking-[0.16em] text-paper/45 transition hover:text-highlight"
          >
            Lihat situs siswa ↗
          </Link>
        </div>
      </aside>

      <div className="lg:pl-64">
        <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-3 lg:hidden">
          <p className="min-w-0 truncate font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            Panel admin · {user.email}
          </p>
          <form action={logoutAction} className="shrink-0">
            <button
              type="submit"
              className="font-mono text-[9px] uppercase tracking-[0.14em] text-accent"
            >
              Keluar
            </button>
          </form>
        </div>
        <main className="mx-auto w-full min-w-0 max-w-[1200px] px-4 py-8 sm:px-8 lg:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
