-- =====================================================================
-- Latihan UAS XI PPLG 2 — Skema Database (Supabase / PostgreSQL)
-- =====================================================================
-- Cara pakai:
--   1. Buka Supabase SQL Editor, tempel seluruh isi file ini, lalu Run.
--      Atau dari terminal (lokal):
--      psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/snippets/001_schema.sql
--   2. Jalankan 002_seed_data.sql jika ingin data contoh.
--   3. Daftarkan admin lewat Supabase Auth (Authentication > Add user),
--      lalu jalankan query di bagian "BOOTSTRAP ADMIN" di bawah.
--
-- Prinsip akses:
--   - anon (pengunjung)  : hanya bisa MEMBACA materi/soal yang dipublikasikan
--                          dan mengirim jawaban lewat fungsi submit_quiz_attempt.
--   - authenticated admin: bisa menambah/edit/hapus materi, mapel, dan soal.
--   - Cek izin dilakukan dua kali: di RLS database DAN di Server Action Next.js.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Fungsi pembantu
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1. Mata pelajaran (kategori materi & latihan)
-- ---------------------------------------------------------------------
create table if not exists public.subjects (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  slug        text not null unique,
  description text not null default '',
  emoji       text not null default '📘',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint subjects_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

drop trigger if exists subjects_set_updated_at on public.subjects;
create trigger subjects_set_updated_at
  before update on public.subjects
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 2. Daftar admin (hanya user yang terdaftar di sini yang boleh menulis)
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER penting agar fungsi ini tidak memicu RLS pada admin_users.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Materi belajar
-- ---------------------------------------------------------------------
create table if not exists public.materials (
  id           uuid primary key default gen_random_uuid(),
  subject_id   uuid not null references public.subjects(id) on delete cascade,
  slug         text not null unique,
  title        text not null,
  summary      text not null default '',
  content      text not null default '',
  emoji        text not null default '📝',
  sort_order   integer not null default 0,
  is_published boolean not null default false,
  created_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint materials_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create index if not exists materials_subject_idx on public.materials (subject_id, sort_order);
create index if not exists materials_published_idx on public.materials (is_published, sort_order);

drop trigger if exists materials_set_updated_at on public.materials;
create trigger materials_set_updated_at
  before update on public.materials
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4. Paket latihan soal (kuis)
-- ---------------------------------------------------------------------
create table if not exists public.quizzes (
  id            uuid primary key default gen_random_uuid(),
  subject_id    uuid references public.subjects(id) on delete set null,
  slug          text not null unique,
  title         text not null,
  description   text not null default '',
  passing_score integer not null default 70 check (passing_score between 0 and 100),
  is_published  boolean not null default false,
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint quizzes_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create index if not exists quizzes_subject_idx on public.quizzes (subject_id);
create index if not exists quizzes_published_idx on public.quizzes (is_published);

drop trigger if exists quizzes_set_updated_at on public.quizzes;
create trigger quizzes_set_updated_at
  before update on public.quizzes
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 5. Soal pilihan ganda
-- ---------------------------------------------------------------------
create table if not exists public.questions (
  id          uuid primary key default gen_random_uuid(),
  quiz_id     uuid not null references public.quizzes(id) on delete cascade,
  prompt      text not null,
  explanation text not null default '',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists questions_quiz_idx on public.questions (quiz_id, sort_order);

-- ---------------------------------------------------------------------
-- 6. Pilihan jawaban (tepat satu jawaban benar per soal)
-- ---------------------------------------------------------------------
create table if not exists public.question_options (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label       text not null check (label in ('A', 'B', 'C', 'D', 'E')),
  content     text not null,
  is_correct  boolean not null default false,
  sort_order  integer not null default 0,
  unique (question_id, label)
);

create index if not exists question_options_question_idx on public.question_options (question_id, sort_order);
create unique index if not exists one_correct_option_per_question
  on public.question_options (question_id) where is_correct;

-- ---------------------------------------------------------------------
-- 7. Riwayat pengerjaan (tanpa login; identitas berupa token sesi acak
--    yang disimpan di localStorage browser siswa)
-- ---------------------------------------------------------------------
create table if not exists public.quiz_attempts (
  id              uuid primary key default gen_random_uuid(),
  quiz_id         uuid not null references public.quizzes(id) on delete cascade,
  participant_name text not null check (char_length(btrim(participant_name)) between 1 and 60),
  session_token   text not null check (session_token ~ '^[0-9a-fA-F-]{32,36}$'),
  correct_count   integer not null default 0,
  total_questions integer not null default 0,
  score           integer not null default 0 check (score between 0 and 100),
  created_at      timestamptz not null default now()
);

create index if not exists quiz_attempts_session_idx
  on public.quiz_attempts (session_token, created_at desc);
create index if not exists quiz_attempts_quiz_idx on public.quiz_attempts (quiz_id, created_at desc);

create table if not exists public.quiz_answers (
  id                uuid primary key default gen_random_uuid(),
  attempt_id        uuid not null references public.quiz_attempts(id) on delete cascade,
  question_id       uuid not null references public.questions(id) on delete cascade,
  selected_option_id uuid references public.question_options(id) on delete set null,
  is_correct        boolean not null default false,
  unique (attempt_id, question_id)
);

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.subjects         enable row level security;
alter table public.admin_users      enable row level security;
alter table public.materials        enable row level security;
alter table public.quizzes          enable row level security;
alter table public.questions        enable row level security;
alter table public.question_options enable row level security;
alter table public.quiz_attempts    enable row level security;
alter table public.quiz_answers     enable row level security;

-- -- subjects: boleh dibaca semua, ditulis admin -------------------------
drop policy if exists "subjects_public_read" on public.subjects;
create policy "subjects_public_read" on public.subjects
  for select using (true);

drop policy if exists "subjects_admin_write" on public.subjects;
create policy "subjects_admin_write" on public.subjects
  for all using (public.is_admin()) with check (public.is_admin());

-- -- admin_users: hanya admin yang boleh melihat daftar ------------------
drop policy if exists "admin_users_read" on public.admin_users;
create policy "admin_users_read" on public.admin_users
  for select using (public.is_admin());

-- -- materials: publik hanya yang dipublikasikan -------------------------
drop policy if exists "materials_public_read" on public.materials;
create policy "materials_public_read" on public.materials
  for select using (is_published);

drop policy if exists "materials_admin_write" on public.materials;
create policy "materials_admin_write" on public.materials
  for all using (public.is_admin()) with check (public.is_admin());

-- -- quizzes ------------------------------------------------------------
drop policy if exists "quizzes_public_read" on public.quizzes;
create policy "quizzes_public_read" on public.quizzes
  for select using (is_published);

drop policy if exists "quizzes_admin_write" on public.quizzes;
create policy "quizzes_admin_write" on public.quizzes
  for all using (public.is_admin()) with check (public.is_admin());

-- -- questions: hanya soal dari kuis yang dipublikasikan (khusus anon; admin lewat questions_admin_write)
drop policy if exists "questions_public_read" on public.questions;
create policy "questions_public_read" on public.questions
  for select to anon using (
    exists (
      select 1 from public.quizzes
      where quizzes.id = questions.quiz_id and quizzes.is_published
    )
  );

drop policy if exists "questions_admin_write" on public.questions;
create policy "questions_admin_write" on public.questions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- -- question_options ---------------------------------------------------
drop policy if exists "question_options_public_read" on public.question_options;
create policy "question_options_public_read" on public.question_options
  for select to anon using (
    exists (
      select 1
      from public.questions
      join public.quizzes on quizzes.id = questions.quiz_id
      where questions.id = question_options.question_id and quizzes.is_published
    )
  );

drop policy if exists "question_options_admin_write" on public.question_options;
create policy "question_options_admin_write" on public.question_options
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- -- hasil latihan: tidak bisa dibaca/ditulis langsung oleh publik --------
--    (semua akses lewat fungsi RPC di bawah, agar skor tidak bisa dipalsukan)
drop policy if exists "quiz_attempts_admin_read" on public.quiz_attempts;
create policy "quiz_attempts_admin_read" on public.quiz_attempts
  for select using (public.is_admin());

drop policy if exists "quiz_answers_admin_read" on public.quiz_answers;
create policy "quiz_answers_admin_read" on public.quiz_answers
  for select using (public.is_admin());

-- =====================================================================
-- HAK AKSES TABEL (RLS tetap berlaku setelah grant)
-- =====================================================================
grant usage on schema public to anon, authenticated;

grant select on public.subjects, public.materials, public.quizzes to anon, authenticated;
grant select on public.questions, public.question_options to authenticated;

-- Batasi kolom yang dapat dibaca anon agar kunci jawaban (is_correct) dan
-- pembahasan (explanation) tidak bocor lewat query langsung Supabase REST API.
revoke select on public.questions, public.question_options from anon;
grant select (id, quiz_id, prompt, sort_order, created_at) on public.questions to anon;
grant select (id, question_id, label, content, sort_order) on public.question_options to anon;

grant insert, update, delete on public.subjects, public.materials,
  public.quizzes, public.questions, public.question_options to authenticated;

revoke all on public.quiz_attempts, public.quiz_answers from anon;
revoke all on public.quiz_attempts, public.quiz_answers from authenticated;
grant select on public.quiz_attempts, public.quiz_answers to authenticated;
grant select on public.admin_users to authenticated;

-- =====================================================================
-- FUNGSI RPC UNTUK SISWA (tanpa login)
-- =====================================================================

-- Kirim jawaban. Fungsi inilah yang menghitung skor di database,
-- sehingga siswa tidak bisa mengirim skor palsu dari browser.
create or replace function public.submit_quiz_attempt(
  p_quiz_id         uuid,
  p_participant_name text,
  p_session_token   text,
  p_answers         jsonb default '{}'::jsonb
)
returns table (
  attempt_id      uuid,
  score           integer,
  correct_count   integer,
  total_questions integer,
  passed          boolean
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_attempt_id uuid;
  v_clean_name text;
  v_total      integer := 0;
  v_correct    integer := 0;
  v_score      integer := 0;
  v_pass_score integer;
  q            record;
  v_answer     text;
  v_selected   uuid;
  v_is_correct boolean;
begin
  if p_participant_name is null or char_length(btrim(p_participant_name)) < 1 then
    raise exception 'Nama tidak boleh kosong';
  end if;
  v_clean_name := left(btrim(p_participant_name), 60);

  if p_session_token is null
     or p_session_token !~ '^[0-9a-fA-F-]{32,36}$' then
    raise exception 'Token sesi tidak valid';
  end if;

  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    raise exception 'Format jawaban tidak valid';
  end if;

  select quizzes.passing_score into v_pass_score
  from public.quizzes
  where quizzes.id = p_quiz_id and quizzes.is_published;

  if not found then
    raise exception 'Latihan tidak tersedia';
  end if;

  insert into public.quiz_attempts
    (quiz_id, participant_name, session_token, correct_count, total_questions, score)
  values (p_quiz_id, v_clean_name, p_session_token, 0, 0, 0)
  returning id into v_attempt_id;

  for q in
    select questions.id from public.questions
    where questions.quiz_id = p_quiz_id
    order by questions.sort_order, questions.created_at
  loop
    v_total := v_total + 1;
    v_answer := p_answers ->> q.id::text;

    if v_answer ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
      v_selected := v_answer::uuid;
    else
      v_selected := null;
    end if;

    v_is_correct := false;
    if v_selected is not null then
      select coalesce(options.is_correct, false) into v_is_correct
      from public.question_options as options
      where options.id = v_selected and options.question_id = q.id;
      v_is_correct := coalesce(v_is_correct, false);
    end if;

    if v_is_correct then
      v_correct := v_correct + 1;
    end if;

    insert into public.quiz_answers
      (attempt_id, question_id, selected_option_id, is_correct)
    values (v_attempt_id, q.id, v_selected, v_is_correct);
  end loop;

  v_score := case when v_total = 0 then 0
                  else round(v_correct::numeric * 100 / v_total)::integer end;

  update public.quiz_attempts
  set correct_count = v_correct,
      total_questions = v_total,
      score = v_score
  where id = v_attempt_id;

  return query
    select v_attempt_id, v_score, v_correct, v_total, v_score >= v_pass_score;
end;
$$;

revoke all on function public.submit_quiz_attempt(uuid, text, text, jsonb) from public;
grant execute on function public.submit_quiz_attempt(uuid, text, text, jsonb) to anon, authenticated;

-- Riwayat latihan milik sesi ini saja (token harus sama persis).
create or replace function public.get_my_attempts(p_session_token text)
returns table (
  id              uuid,
  quiz_slug       text,
  quiz_title      text,
  score           integer,
  correct_count   integer,
  total_questions integer,
  created_at      timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select a.id, q.slug, q.title, a.score, a.correct_count, a.total_questions, a.created_at
  from public.quiz_attempts a
  join public.quizzes q on q.id = a.quiz_id
  where a.session_token = p_session_token
  order by a.created_at desc
  limit 50;
$$;

revoke all on function public.get_my_attempts(text) from public;
grant execute on function public.get_my_attempts(text) to anon, authenticated;

-- Pembahasan hasil: hanya untuk attempt dengan token sesi yang sama.
create or replace function public.get_attempt_review(
  p_attempt_id   uuid,
  p_session_token text
)
returns table (
  prompt           text,
  explanation      text,
  selected_label   text,
  selected_content text,
  correct_label    text,
  correct_content  text,
  is_correct       boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    qu.prompt,
    qu.explanation,
    chosen.label,
    chosen.content,
    truth.label,
    truth.content,
    ans.is_correct
  from public.quiz_attempts a
  join public.quiz_answers ans on ans.attempt_id = a.id
  join public.questions qu on qu.id = ans.question_id
  left join public.question_options chosen on chosen.id = ans.selected_option_id
  left join public.question_options truth on truth.question_id = qu.id and truth.is_correct
  where a.id = p_attempt_id and a.session_token = p_session_token
  order by qu.sort_order, qu.created_at;
$$;

revoke all on function public.get_attempt_review(uuid, text) from public;
grant execute on function public.get_attempt_review(uuid, text) to anon, authenticated;

-- =====================================================================
-- BOOTSTRAP ADMIN (jalankan setelah membuat user di Supabase Auth)
-- =====================================================================
-- Ganti email di bawah dengan email admin, lalu jalankan:
--
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'admin@pplg2.school.id'
-- on conflict (user_id) do nothing;
--
-- Untuk menghapus hak admin:
-- delete from public.admin_users where user_id = (
--   select id from auth.users where email = 'admin@pplg2.school.id'
-- );
--
-- Disarankan: matikan public signup di Supabase (Dashboard > Authentication >
-- Providers > Email > Allow new users to sign up = off) dan cukup invite admin.
-- =====================================================================
