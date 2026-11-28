"use client";

import { Auth } from "@/lib/auth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/materi", label: "Materi" },
  { href: "/latihan", label: "Latihan" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    (async () => {
      const user = await Auth.getAdminUser();
      if (user) {
        setIsAdmin(true);
      }
    })();
  }, []);
  console.log(isAdmin);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/20 bg-paper/95 backdrop-blur-md">
      <div className="border-b border-ink/10 bg-ink text-paper">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-1.5 font-mono text-[8px] uppercase tracking-[0.22em] sm:px-6 sm:text-[9px]">
          <span>Ruang belajar · XI PPLG 2</span>
          <span className="hidden text-paper/55 md:inline">
            Baca materi — latihan soal — lihat hasil
          </span>
          <span className="text-highlight">Tanpa login</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link
          href="/"
          onClick={closeMenu}
          className="group flex items-center gap-3"
        >
          <span className="grid h-10 w-10 place-items-center border border-ink bg-accent font-display text-xl italic leading-none text-white transition duration-300 group-hover:-rotate-6">
            P
          </span>
          <span className="leading-none">
            <span className="block font-display text-2xl tracking-[-0.02em]">
              PPLG<span className="italic text-accent">/2</span>
            </span>
            <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.24em] text-muted">
              Pusat Latihan UAS
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex sm:gap-1">
          {navItems.map((item, index) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-1.5 px-2 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition sm:gap-2 sm:px-3 ${
                  active ? "text-accent" : "text-ink-soft hover:text-ink"
                }`}
              >
                <span
                  className={`text-[8px] ${active ? "text-accent" : "text-muted/60"}`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="border-b border-transparent pb-0.5 group-hover:border-current">
                  {item.label}
                </span>
              </Link>
            );
          })}
          <Link
            href={isAdmin ? "/admin" : "/login"}
            className={`ml-1 flex items-center gap-1 border px-2.5 py-2 font-mono text-[9px] uppercase tracking-[0.12em] transition sm:ml-2 sm:px-3 ${
              pathname.startsWith("/login")
                ? "border-accent bg-accent text-white"
                : "border-ink text-ink hover:bg-ink hover:text-paper"
            }`}
          >
            Admin <span aria-hidden>↗</span>
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[9px] uppercase tracking-[0.14em] transition md:hidden ${
            open
              ? "border-ink bg-ink text-paper"
              : "border-ink text-ink hover:bg-ink hover:text-paper"
          }`}
        >
          <span aria-hidden className="flex h-3.5 w-5 flex-col justify-between">
            <span
              className={`h-px w-full bg-current transition duration-200 ${
                open ? "translate-y-[6px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-px w-full bg-current transition duration-200 ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-px w-full bg-current transition duration-200 ${
                open ? "-translate-y-[6px] -rotate-45" : ""
              }`}
            />
          </span>
          {open ? "Tutup" : "Menu"}
        </button>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-b border-ink bg-paper shadow-[0_8px_0_0_#171410] md:hidden"
        >
          <div className="mx-auto max-w-[1400px] px-4 pb-5 pt-2 sm:px-6">
            <div className="flex items-center justify-between border-b border-ink/15 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
              <span>Menu</span>
              <span className="text-accent">Tanpa login</span>
            </div>

            <nav className="flex flex-col">
              {navItems.map((item, index) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenu}
                    className={`flex items-center justify-between gap-4 border-b border-ink/10 py-4 transition ${
                      active ? "text-accent" : "text-ink hover:text-accent"
                    }`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-[9px] text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-2xl leading-none">
                        {item.label}
                      </span>
                    </span>
                    <span aria-hidden className="font-mono text-xs">
                      {active ? "●" : "↗"}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <Link
              href={isAdmin ? "/admin" : "/login"}
              onClick={closeMenu}
              className={`mt-4 flex items-center justify-between gap-3 border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                pathname.startsWith("/login")
                  ? "border-accent bg-accent text-white"
                  : "border-ink text-ink hover:bg-ink hover:text-paper"
              }`}
            >
              <span>Masuk sebagai admin</span>
              <span aria-hidden>↗</span>
            </Link>

            <p className="mt-3 font-mono text-[8px] leading-4 text-muted">
              Siswa bebas membaca dan berlatih tanpa akun.
            </p>
          </div>
        </div>
      ) : null}
    </header>
  );
}
