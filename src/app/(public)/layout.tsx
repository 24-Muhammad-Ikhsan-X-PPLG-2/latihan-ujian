import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Halaman publik membaca database Supabase melalui cookie server client,
// sehingga dirender saat request (bukan shell statis).
export const instant = false;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="relative flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
