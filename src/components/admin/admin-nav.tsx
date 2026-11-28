"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/admin", label: "Dashboard", icon: "◱" },
  { href: "/admin/mapel", label: "Mata Pelajaran", icon: "◫" },
  { href: "/admin/materi", label: "Materi", icon: "▤" },
  { href: "/admin/latihan", label: "Latihan & Soal", icon: "◈" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-4 lg:pb-0">
      {navigation.map((item, index) => {
        const active =
          item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group flex shrink-0 items-center gap-3 border px-3 py-2.5 font-mono text-[9px] uppercase tracking-[0.14em] transition ${
              active
                ? "border-paper/25 bg-paper/10 text-highlight"
                : "border-transparent text-paper/55 hover:border-paper/15 hover:text-paper"
            }`}
          >
            <span className="text-[10px] text-paper/30">{item.icon}</span>
            <span>{item.label}</span>
            <span className="ml-auto hidden text-[8px] text-paper/25 lg:block">
              {String(index + 1).padStart(2, "0")}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
