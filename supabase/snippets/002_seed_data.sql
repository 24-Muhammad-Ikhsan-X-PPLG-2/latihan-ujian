-- =====================================================================
-- Data contoh untuk Latihan UAS XI PPLG 2
-- Jalankan setelah 001_schema.sql. Aman dijalankan ulang (idempoten).
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/snippets/002_seed_data.sql
-- =====================================================================

-- ---------------------------------------------------------------------
-- Mata pelajaran
-- ---------------------------------------------------------------------
insert into public.subjects (id, name, slug, description, emoji, sort_order) values
  ('11111111-1111-4111-8111-111111111111', 'Pemrograman Web', 'pemrograman-web',
   'HTML, CSS, JavaScript, dan dasar pengembangan web modern.', '🌐', 1),
  ('11111111-2222-4222-8222-222222222222', 'Pemrograman Berorientasi Objek', 'pbo',
   'Konsep class, objek, enkapsulasi, inheritance, dan polymorphism.', '🧩', 2),
  ('11111111-3333-4333-8333-333333333333', 'Basis Data', 'basis-data',
   'Model relasional, SQL, normalisasi, dan desain skema database.', '🗄️', 3)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- Materi
-- ---------------------------------------------------------------------
insert into public.materials
  (id, subject_id, slug, title, summary, content, emoji, sort_order, is_published)
select
  '22111111-1111-4111-8111-111111111111', s.id, 'dasar-html-css',
  'Dasar HTML & CSS',
  'Struktur halaman web dan cara memberi gaya dengan CSS.',
  E'## Apa itu HTML?\nHTML (HyperText Markup Language) adalah bahasa markup yang digunakan untuk menyusun struktur halaman web. Setiap elemen ditulis dengan tag pembuka dan tag penutup, misalnya <p>...</p>.\n\n## Struktur dasar\n- <!DOCTYPE html> : deklarasi versi HTML\n- <html> : elemen akar halaman\n- <head> : metadata, judul, dan tautan CSS\n- <body> : konten yang tampil di browser\n\n## Apa itu CSS?\nCSS (Cascading Style Sheets) mengatur tampilan elemen HTML. Ada tiga cara menulis CSS: inline, internal (tag <style>), dan eksternal (file .css).\n\n## Contoh selektor\n- `.judul` memilih elemen dengan class "judul"\n- `#utama` memilih elemen dengan id "utama"\n- `p` memilih semua paragraf\n\nTips: gunakan class untuk gaya yang dipakai berulang, dan id untuk elemen yang unik.',
  '📄', 1, true
from public.subjects s where s.slug = 'pemrograman-web'
on conflict (slug) do nothing;

insert into public.materials
  (id, subject_id, slug, title, summary, content, emoji, sort_order, is_published)
select
  '22111111-2222-4222-8222-222222222222', s.id, 'konsep-class-objek',
  'Konsep Class & Objek',
  'Memahami blueprint (class) dan hasil instantiate (objek) dalam PBO.',
  E'## Class dan Objek\nClass adalah cetakan atau blueprint, sedangkan objek adalah hasil nyata dari class tersebut. Proses membuat objek disebut instantiasi.\n\n## Tiga pilar PBO\n- **Enkapsulasi**: menyembunyikan detail internal dengan modifier akses (private/protected).\n- **Inheritance**: class anak mewarisi sifat dan perilaku class induk.\n- **Polymorphism**: satu nama metode dapat memiliki beberapa bentuk implementasi.\n\n## Contoh\nClass `Siswa` memiliki atribut `nama` dan `kelas`, serta metode `belajar()`. Objek `andi` dibuat dari class tersebut lalu memanggil `andi.belajar()`.\n\n## Constructor\nConstructor adalah metode khusus yang dipanggil saat objek dibuat. Fungsinya menginisialisasi nilai awal atribut.',
  '🧠', 1, true
from public.subjects s where s.slug = 'pbo'
on conflict (slug) do nothing;

insert into public.materials
  (id, subject_id, slug, title, summary, content, emoji, sort_order, is_published)
select
  '22111111-3333-4333-8333-333333333333', s.id, 'sql-dasar',
  'SQL Dasar: SELECT & JOIN',
  'Mengambil data dengan SELECT, filter WHERE, dan menggabungkan tabel.',
  E'## Query SELECT\n`SELECT kolom FROM tabel WHERE kondisi;` adalah pola dasar pengambilan data.\n\n## Klausa penting\n- `WHERE` : menyaring baris\n- `ORDER BY` : mengurutkan hasil\n- `LIMIT` : membatasi jumlah baris\n- `GROUP BY` : mengelompokkan data, biasanya dengan `COUNT()`, `SUM()`, atau `AVG()`\n\n## JOIN\n- `INNER JOIN` hanya menampilkan baris yang cocok di kedua tabel.\n- `LEFT JOIN` tetap menampilkan semua baris tabel kiri meski tidak ada yang cocok.\n\n## Contoh\n`SELECT s.nama, m.judul FROM siswa s JOIN materi m ON m.siswa_id = s.id;`\n\nIngat: selalu gunakan `PRIMARY KEY` dan `FOREIGN KEY` agar relasi antar tabel tetap konsisten.',
  '🗃️', 1, true
from public.subjects s where s.slug = 'basis-data'
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- Paket latihan soal
-- ---------------------------------------------------------------------
insert into public.quizzes
  (id, subject_id, slug, title, description, passing_score, is_published)
select
  '33111111-1111-4111-8111-111111111111', s.id, 'latihan-html-css',
  'Latihan HTML & CSS', '10 soal pilihan ganda untuk menguji dasar HTML dan CSS.', 70, true
from public.subjects s where s.slug = 'pemrograman-web'
on conflict (slug) do nothing;

insert into public.quizzes
  (id, subject_id, slug, title, description, passing_score, is_published)
select
  '33111111-2222-4222-8222-222222222222', s.id, 'latihan-pbo',
  'Latihan Konsep PBO', 'Uji pemahaman class, objek, dan pilar PBO.', 70, true
from public.subjects s where s.slug = 'pbo'
on conflict (slug) do nothing;

insert into public.quizzes
  (id, subject_id, slug, title, description, passing_score, is_published)
select
  '33111111-3333-4333-8333-333333333333', s.id, 'latihan-sql',
  'Latihan SQL Dasar', 'Soal SELECT, WHERE, GROUP BY, dan JOIN.', 70, true
from public.subjects s where s.slug = 'basis-data'
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- Soal: Latihan HTML & CSS
-- ---------------------------------------------------------------------
insert into public.questions (id, quiz_id, prompt, explanation, sort_order) values
  ('44111111-1111-4111-8111-111111111111', '33111111-1111-4111-8111-111111111111',
   'Tag HTML yang digunakan untuk membuat paragraf adalah ...',
   'Tag <p> digunakan untuk paragraf, sedangkan <h1>-<h6> untuk judul.', 1),
  ('44111111-1112-4111-8111-111111111112', '33111111-1111-4111-8111-111111111111',
   'Atribut CSS yang digunakan untuk mengubah warna teks adalah ...',
   'Properti color mengubah warna teks; background-color mengubah warna latar.', 2),
  ('44111111-1113-4111-8111-111111111113', '33111111-1111-4111-8111-111111111111',
   'Penulisan selektor class yang benar dalam CSS adalah ...',
   'Selektor class diawali tanda titik, misalnya .judul. Selektor id diawali #.', 3)
on conflict (id) do nothing;

insert into public.question_options (id, question_id, label, content, is_correct, sort_order) values
  ('55111111-1111-4111-8111-111111111101', '44111111-1111-4111-8111-111111111111', 'A', '<p>', true, 1),
  ('55111111-1111-4111-8111-111111111102', '44111111-1111-4111-8111-111111111111', 'B', '<br>', false, 2),
  ('55111111-1111-4111-8111-111111111103', '44111111-1111-4111-8111-111111111111', 'C', '<section>', false, 3),
  ('55111111-1111-4111-8111-111111111104', '44111111-1111-4111-8111-111111111111', 'D', '<span>', false, 4),
  ('55111111-1112-4111-8111-111111111101', '44111111-1112-4111-8111-111111111112', 'A', 'font-size', false, 1),
  ('55111111-1112-4111-8111-111111111102', '44111111-1112-4111-8111-111111111112', 'B', 'color', true, 2),
  ('55111111-1112-4111-8111-111111111103', '44111111-1112-4111-8111-111111111112', 'C', 'background', false, 3),
  ('55111111-1112-4111-8111-111111111104', '44111111-1112-4111-8111-111111111112', 'D', 'margin', false, 4),
  ('55111111-1113-4111-8111-111111111101', '44111111-1113-4111-8111-111111111113', 'A', '#judul', false, 1),
  ('55111111-1113-4111-8111-111111111102', '44111111-1113-4111-8111-111111111113', 'B', 'judul', false, 2),
  ('55111111-1113-4111-8111-111111111103', '44111111-1113-4111-8111-111111111113', 'C', '.judul', true, 3),
  ('55111111-1113-4111-8111-111111111104', '44111111-1113-4111-8111-111111111113', 'D', '*judul', false, 4)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Soal: Latihan Konsep PBO
-- ---------------------------------------------------------------------
insert into public.questions (id, quiz_id, prompt, explanation, sort_order) values
  ('44111111-2221-4222-8222-222222222221', '33111111-2222-4222-8222-222222222222',
   'Class dalam pemrograman berorientasi objek adalah ...',
   'Class berperan sebagai cetakan/blueprint, sedangkan objek adalah instance dari class.', 1),
  ('44111111-2222-4222-8222-222222222222', '33111111-2222-4222-8222-222222222222',
   'Menyembunyikan atribut dengan modifier private merupakan pilar ...',
   'Enkapsulasi menjaga data internal tetap terlindungi dari akses langsung.', 2),
  ('44111111-2223-4222-8222-222222222223', '33111111-2222-4222-8222-222222222222',
   'Kemampuan class anak untuk mewarisi perilaku class induk disebut ...',
   'Inheritance memungkinkan reuse kode melalui pewarisan.', 3)
on conflict (id) do nothing;

insert into public.question_options (id, question_id, label, content, is_correct, sort_order) values
  ('55111111-2221-4222-8222-222222222201', '44111111-2221-4222-8222-222222222221', 'A', 'Objek yang sudah dibuat', false, 1),
  ('55111111-2221-4222-8222-222222222202', '44111111-2221-4222-8222-222222222221', 'B', 'Blueprint untuk membuat objek', true, 2),
  ('55111111-2221-4222-8222-222222222203', '44111111-2221-4222-8222-222222222221', 'C', 'Fungsi matematika', false, 3),
  ('55111111-2221-4222-8222-222222222204', '44111111-2221-4222-8222-222222222221', 'D', 'Tipe data primitif', false, 4),
  ('55111111-2222-4222-8222-222222222201', '44111111-2222-4222-8222-222222222222', 'A', 'Polymorphism', false, 1),
  ('55111111-2222-4222-8222-222222222202', '44111111-2222-4222-8222-222222222222', 'B', 'Inheritance', false, 2),
  ('55111111-2222-4222-8222-222222222203', '44111111-2222-4222-8222-222222222222', 'C', 'Enkapsulasi', true, 3),
  ('55111111-2222-4222-8222-222222222204', '44111111-2222-4222-8222-222222222222', 'D', 'Abstraksi', false, 4),
  ('55111111-2223-4222-8222-222222222201', '44111111-2223-4222-8222-222222222223', 'A', 'Enkapsulasi', false, 1),
  ('55111111-2223-4222-8222-222222222202', '44111111-2223-4222-8222-222222222223', 'B', 'Polymorphism', false, 2),
  ('55111111-2223-4222-8222-222222222203', '44111111-2223-4222-8222-222222222223', 'C', 'Inheritance', true, 3),
  ('55111111-2223-4222-8222-222222222204', '44111111-2223-4222-8222-222222222223', 'D', 'Instantiasi', false, 4)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Soal: Latihan SQL Dasar
-- ---------------------------------------------------------------------
insert into public.questions (id, quiz_id, prompt, explanation, sort_order) values
  ('44111111-3331-4333-8333-333333333331', '33111111-3333-4333-8333-333333333333',
   'Klausa SQL untuk menyaring baris sebelum pengelompokan adalah ...',
   'WHERE menyaring baris; HAVING menyaring hasil GROUP BY.', 1),
  ('44111111-3332-4333-8333-333333333332', '33111111-3333-4333-8333-333333333333',
   'JOIN yang tetap menampilkan seluruh baris tabel kiri adalah ...',
   'LEFT JOIN mengembalikan semua baris tabel kiri, dengan NULL untuk sisi kanan yang tidak cocok.', 2),
  ('44111111-3333-4333-8333-333333333333', '33111111-3333-4333-8333-333333333333',
   'Fungsi agregat untuk menghitung jumlah baris adalah ...',
   'COUNT() menghitung baris, sedangkan SUM() menjumlahkan nilai.', 3)
on conflict (id) do nothing;

insert into public.question_options (id, question_id, label, content, is_correct, sort_order) values
  ('55111111-3331-4333-8333-333333333301', '44111111-3331-4333-8333-333333333331', 'A', 'WHERE', true, 1),
  ('55111111-3331-4333-8333-333333333302', '44111111-3331-4333-8333-333333333331', 'B', 'HAVING', false, 2),
  ('55111111-3331-4333-8333-333333333303', '44111111-3331-4333-8333-333333333331', 'C', 'ORDER BY', false, 3),
  ('55111111-3331-4333-8333-333333333304', '44111111-3331-4333-8333-333333333331', 'D', 'LIMIT', false, 4),
  ('55111111-3332-4333-8333-333333333301', '44111111-3332-4333-8333-333333333332', 'A', 'INNER JOIN', false, 1),
  ('55111111-3332-4333-8333-333333333302', '44111111-3332-4333-8333-333333333332', 'B', 'LEFT JOIN', true, 2),
  ('55111111-3332-4333-8333-333333333303', '44111111-3332-4333-8333-333333333332', 'C', 'CROSS JOIN', false, 3),
  ('55111111-3332-4333-8333-333333333304', '44111111-3332-4333-8333-333333333332', 'D', 'FULL JOIN', false, 4),
  ('55111111-3333-4333-8333-333333333301', '44111111-3333-4333-8333-333333333333', 'A', 'SUM()', false, 1),
  ('55111111-3333-4333-8333-333333333302', '44111111-3333-4333-8333-333333333333', 'B', 'AVG()', false, 2),
  ('55111111-3333-4333-8333-333333333303', '44111111-3333-4333-8333-333333333333', 'C', 'COUNT()', true, 3),
  ('55111111-3333-4333-8333-333333333304', '44111111-3333-4333-8333-333333333333', 'D', 'MAX()', false, 4)
on conflict (id) do nothing;

-- Rerun aman: urutan sort_order sudah ditetapkan pada INSERT pertama.
