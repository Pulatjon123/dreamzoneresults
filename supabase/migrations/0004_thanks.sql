-- Results imported from the public Telegram channel often have no published starting score or
-- study time. Allow those to be empty instead of inventing numbers.
alter table public.students alter column starting_score drop not null;
alter table public.students alter column study_duration_months drop not null;

-- ---------- Thank-you messages ----------
-- Shown separately from results. A message is public only while its student is public
-- (has consent), so a "remove my result" request also hides the student's thanks.
create table public.thanks (
  id text primary key default gen_random_uuid()::text,
  student_slug text not null references public.students(slug) on update cascade on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 120),
  author_role text not null default 'student' check (author_role in ('student', 'parent')),
  text_en text not null check (char_length(text_en) between 2 and 2000),
  text_original text,
  original_language text default 'uz',
  message_date date not null,
  source_url text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index thanks_student_idx on public.thanks (student_slug);
alter table public.thanks enable row level security;
create policy "read thanks" on public.thanks for select to anon, authenticated
  using (
    exists (select 1 from public.students s where s.slug = student_slug and s.has_consent)
    or (select public.is_staff())
  );
create policy "staff insert thanks" on public.thanks for insert to authenticated with check ((select public.is_staff()));
create policy "staff update thanks" on public.thanks for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "staff delete thanks" on public.thanks for delete to authenticated using ((select public.is_staff()));

grant select on public.thanks to anon, authenticated;
grant insert, update, delete on public.thanks to authenticated;
grant all on public.thanks to service_role;
