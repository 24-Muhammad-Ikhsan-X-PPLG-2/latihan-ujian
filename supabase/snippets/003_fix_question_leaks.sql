-- =====================================================================
-- Patch Keamanan: Tutup kebocoran kunci jawaban & pembahasan pada role anon
-- =====================================================================
-- Jalankan file ini di Supabase SQL Editor atau psql jika skema 001_schema.sql
-- sudah pernah diterapkan sebelumnya. Aman dijalankan ulang (idempoten).
-- =====================================================================

-- 1. Batasi policy public_read hanya untuk role anon, dan admin_write untuk authenticated.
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

-- 2. Batasi hak SELECT kolom untuk anon agar is_correct dan explanation
--    tidak bisa dibaca langsung melalui PostgREST (hanya via RPC get_attempt_review).
revoke select on public.questions, public.question_options from anon;
grant select (id, quiz_id, prompt, sort_order, created_at) on public.questions to anon;
grant select (id, question_id, label, content, sort_order) on public.question_options to anon;
