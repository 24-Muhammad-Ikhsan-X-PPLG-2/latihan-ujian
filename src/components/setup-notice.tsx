export function SetupNotice({ message }: { message?: string }) {
  return (
    <div className="border border-accent/40 bg-accent-soft p-5">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
        Database belum siap dibaca
      </p>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        Jalankan file SQL di <code className="border border-ink/15 bg-paper px-1.5 py-0.5 font-mono text-xs">supabase/snippets/</code>{" "}
        terlebih dahulu, lalu muat ulang halaman.
      </p>
      {message ? <p className="mt-3 font-mono text-[10px] leading-5 text-accent/80">Detail: {message}</p> : null}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="border border-dashed border-ink/25 bg-paper-light px-6 py-14 text-center">
      <span className="font-display text-4xl italic text-accent">*</span>
      <p className="mt-3 font-display text-2xl text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}
