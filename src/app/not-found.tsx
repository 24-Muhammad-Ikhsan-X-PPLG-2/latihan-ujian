import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="max-w-lg text-center">
        <p className="font-display text-[8rem] leading-none text-ink/10 sm:text-[11rem]">404</p>
        <span className="stamp">Halaman hilang</span>
        <h1 className="mt-5 font-display text-4xl leading-none">Sepertinya kamu salah halaman.</h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          Materi atau latihan yang kamu cari mungkin sudah dihapus atau belum dipublikasikan.
        </p>
        <Link href="/" className="btn btn-accent mt-7">
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
