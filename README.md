# Latihan UAS XI PPLG 2

Web aplikasi untuk siswa kelas XI PPLG 2 membaca materi dan mengerjakan latihan soal UAS.
**Siswa tidak perlu login.** Menambah/mengubah materi dan soal hanya bisa done oleh admin yang login.

## Fitur

- **Publik (tanpa login)**: daftar materi per mata pelajaran, pencarian materi, halaman materi dengan
  pembahasan singkat, paket latihan pilihan ganda, skor otomatis, pembahasan, dan riwayat latihan
  yang disimpan di browser (localStorage).
- **Admin**: login dengan Supabase Auth, kelola mata pelajaran, materi, paket latihan, dan soal
  pilihan ganda (termasuk status publikasi).

## Arsitektur singkat

```
Pengunjung (anon) ──► RLS: SELECT pada data yang is_published = true
                  └─► RPC submit_quiz_attempt(): jawaban dinilai di database, bukan di browser

Admin (authenticated + admin_users) ──► RLS: INSERT/UPDATE/DELETE
                                    └─► Server Actions memeriksa sesi + peran admin
```

Tabel: `subjects`, `materials`, `quizzes`, `questions`, `question_options`, `quiz_attempts`,
`quiz_answers`, `admin_users`.

## Menjalankan secara lokal

1. Install dependency: `bun install`
2. Salin `.env.example` menjadi `.env` dan isi:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
   ```

3. Jalankan Supabase lokal: `supabase start`
4. Terapkan skema database:

   ```bash
   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" \
     -v ON_ERROR_STOP=1 -f supabase/snippets/001_schema.sql
   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" \
     -v ON_ERROR_STOP=1 -f supabase/snippets/002_seed_data.sql
   ```

   Untuk project hosted, tempel isi file tersebut ke **Supabase SQL Editor** dan Run.

5. Buat akun admin di Supabase Studio (**Authentication → Add user**), lalu daftarkan sebagai admin:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'admin@pplg2.school.id'
   on conflict (user_id) do nothing;
   ```

6. Jalankan web: `bun dev`, lalu buka http://localhost:3000

> Disarankan mematikan pendaftaran publik di Supabase Auth agar hanya admin yang bisa masuk.
> Siswa tetap menggunakan aplikasi tanpa akun.

## Struktur direktori

- `supabase/snippets/001_schema.sql` — seluruh tabel, RLS, dan fungsi RPC.
- `supabase/snippets/002_seed_data.sql` — data contoh (3 mapel, 3 materi, 3 paket soal).
- `src/lib/data.ts` — akses data publik/admin dari server.
- `src/lib/admin.ts` — pengecekan sesi admin (dipakai layout & Server Actions).
- `src/app/(public)` — halaman siswa.
- `src/app/admin` — panel admin.
- `src/components/quiz-runner.tsx` — pengajar kuis, submit, dan pembahasan.
