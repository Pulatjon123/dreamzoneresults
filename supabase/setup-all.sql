-- Dream Zone: complete database setup (tables, security rules, storage, demo data).
-- Paste into Supabase → SQL Editor → Run. Safe to run once on a fresh project.

-- ===== migrations/0001_init.sql =====
-- Dream Zone — initial schema
-- Public visitors (anon role) can read published content and submit leads.
-- Only staff (users listed in public.staff) can change anything or read leads.

-- ---------- Staff ----------
create table public.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.staff enable row level security;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()));
$$;
revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to anon, authenticated;

create policy "staff see own row" on public.staff for select to authenticated using (user_id = (select auth.uid()));

-- ---------- Teachers ----------
create table public.teachers (
  name text primary key check (char_length(name) between 3 and 120),
  role text not null default '',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.teachers enable row level security;
create policy "public read teachers" on public.teachers for select to anon, authenticated using (true);
create policy "staff insert teachers" on public.teachers for insert to authenticated with check ((select public.is_staff()));
create policy "staff update teachers" on public.teachers for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "staff delete teachers" on public.teachers for delete to authenticated using ((select public.is_staff()));

-- ---------- Students (achievements) ----------
create table public.students (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  full_name text not null check (char_length(full_name) between 3 and 120),
  photo text,
  exam_type text not null check (exam_type in ('IELTS', 'SAT', 'Mathematics', 'General English')),
  starting_score numeric not null,
  final_score numeric not null,
  study_duration_months int not null check (study_duration_months between 1 and 60),
  achievement_date date not null,
  achievement_year int generated always as (extract(year from achievement_date)::int) stored,
  teacher text not null default '',
  story text not null default '',
  video_url text,
  certificate_image text,
  is_verified boolean not null default false,
  has_consent boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index students_teacher_idx on public.students (teacher);
alter table public.students enable row level security;
-- Visitors only ever see records with consent; staff see everything.
create policy "read students" on public.students for select to anon, authenticated
  using (has_consent or (select public.is_staff()));
create policy "staff insert students" on public.students for insert to authenticated with check ((select public.is_staff()));
create policy "staff update students" on public.students for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "staff delete students" on public.students for delete to authenticated using ((select public.is_staff()));

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
create trigger students_touch before update on public.students for each row execute function public.touch_updated_at();

-- Number of records hidden for lack of consent (count only, for the transparency note on /statistika).
create or replace function public.hidden_student_count()
returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.students where not has_consent;
$$;
revoke all on function public.hidden_student_count() from public;
grant execute on function public.hidden_student_count() to anon, authenticated;

-- ---------- Timeline ----------
create table public.timeline_years (
  year int primary key check (year between 2000 and 2100),
  title text not null default '',
  milestones text[] not null default '{}',
  is_demo boolean not null default false
);
alter table public.timeline_years enable row level security;
create policy "public read timeline" on public.timeline_years for select to anon, authenticated using (true);
create policy "staff insert timeline" on public.timeline_years for insert to authenticated with check ((select public.is_staff()));
create policy "staff update timeline" on public.timeline_years for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "staff delete timeline" on public.timeline_years for delete to authenticated using ((select public.is_staff()));

-- ---------- Site settings (single row) ----------
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  brand jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create policy "public read settings" on public.site_settings for select to anon, authenticated using (true);
create policy "staff insert settings" on public.site_settings for insert to authenticated with check ((select public.is_staff()));
create policy "staff update settings" on public.site_settings for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
insert into public.site_settings (id) values (1);

-- ---------- Leads (form submissions) ----------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('registration', 'removal-request')),
  full_name text not null check (char_length(full_name) between 3 and 120),
  phone text not null check (phone ~ '^\+998 \d{2} \d{3} \d{2} \d{2}$'),
  course text check (course is null or char_length(course) <= 60),
  message text check (message is null or char_length(message) <= 2000),
  student_slug text check (student_slug is null or char_length(student_slug) <= 140),
  status text not null default 'new' check (status in ('new', 'done')),
  created_at timestamptz not null default now()
);
create index leads_created_idx on public.leads (created_at desc);
alter table public.leads enable row level security;
-- Anyone may submit a new lead; nobody but staff can read, change or delete them.
create policy "anyone submits leads" on public.leads for insert to anon, authenticated with check (status = 'new');
create policy "staff read leads" on public.leads for select to authenticated using ((select public.is_staff()));
create policy "staff update leads" on public.leads for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "staff delete leads" on public.leads for delete to authenticated using ((select public.is_staff()));

-- ---------- Storage: photos & certificates ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "staff upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_staff()));
create policy "staff update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_staff()));
create policy "staff delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_staff()));

-- ===== migrations/0002_owner.sql =====
-- Owner role: exactly one staff member is the owner (the founder). Only the owner can add or remove admins,
-- which happens through the "manage-admins" Edge Function (it needs the service role to create logins).
alter table public.staff add column is_owner boolean not null default false;
alter table public.staff add column login text;
create unique index staff_single_owner on public.staff (is_owner) where is_owner;

-- ===== migrations/0003_grants.sql =====
-- Table privileges for the Data API roles. Newer Supabase projects no longer grant these automatically.
-- Row-level security policies (0001) still decide which rows each role may see or change.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.teachers, public.students, public.timeline_years, public.site_settings to anon, authenticated;
grant insert on public.leads to anon, authenticated;
grant insert, update, delete on public.teachers, public.students, public.timeline_years to authenticated;
grant insert, update on public.site_settings to authenticated;
grant select, update, delete on public.leads to authenticated;
grant select on public.staff to authenticated;
grant all on all tables in schema public to service_role;

-- ===== seed.sql =====
-- DEMO DATA — generated by scripts/gen-seed.ts. Fictional records, all marked is_demo = true.

insert into public.teachers (name, role, is_demo) values
  ('Dilnoza Rahimova', 'IELTS teacher', true),
  ('Jasur Toshmatov', 'IELTS teacher', true),
  ('Malika Yusupova', 'SAT and Mathematics teacher', true),
  ('Bekzod Aliyev', 'General English and Mathematics teacher', true)
on conflict (name) do nothing;

insert into public.students (id, slug, full_name, photo, exam_type, starting_score, final_score, study_duration_months, achievement_date, teacher, story, video_url, certificate_image, is_verified, has_consent, is_demo) values
  ('demo-001', 'ali-karimov', 'Ali Karimov', null, 'IELTS', 5, 7.5, 8, '2025-06-14', 'Dilnoza Rahimova', 'At first I really struggled with Speaking — I couldn’t put my thoughts into English quickly. Weekly mock interviews and detailed Writing feedback helped me the most. In 8 months I went from 5.0 to 7.5 and applied to a university abroad.', null, null, true, true, true),
  ('demo-002', 'madina-saidova', 'Madina Saidova', null, 'IELTS', 5.5, 8, 7, '2025-11-02', 'Jasur Toshmatov', 'I never had enough time in Reading. My teacher and I practised against the clock every day, and I logged my mistakes in a table. In the end I got 9.0 in Reading and 8.0 overall.', null, null, true, true, true),
  ('demo-003', 'sardor-umarov', 'Sardor Umarov', null, 'IELTS', 4.5, 7, 10, '2024-08-20', 'Dilnoza Rahimova', 'My grammar was very weak. We first strengthened the General English basics, then moved on to the IELTS format. I was patient — and got 7.0 in 10 months.', null, null, true, true, true),
  ('demo-004', 'nilufar-ergasheva', 'Nilufar Ergasheva', null, 'IELTS', 6, 7.5, 4, '2024-03-09', 'Jasur Toshmatov', 'I needed 7.5 for a scholarship and had little time. In the intensive group I fully mastered the structure of Writing Task 2 and reached my goal in 4 months.', null, null, true, true, true),
  ('demo-005', 'jahongir-nazarov', 'Jahongir Nazarov', null, 'IELTS', 4, 6, 9, '2023-12-16', 'Dilnoza Rahimova', 'I studied in one of the centre’s very first groups. 6.0 isn’t the highest score, but it was a big step for me: now I’m preparing for a master’s degree.', null, null, true, true, true),
  ('demo-006', 'zarina-qodirova', 'Zarina Qodirova', null, 'IELTS', 5.5, 7, 5, '2026-04-18', 'Jasur Toshmatov', 'I couldn’t tell accents apart in Listening. Listening to podcasts and doing dictation every day solved it.', null, null, true, true, true),
  ('demo-007', 'otabek-mirzayev', 'Otabek Mirzayev', null, 'IELTS', 5, 6.5, 6, '2026-09-05', 'Dilnoza Rahimova', 'I studied while working, so I chose the evening group. With 6.5 I joined an international project at my company.', null, null, true, true, true),
  ('demo-008', 'kamola-xasanova', 'Kamola Xasanova', null, 'IELTS', 6.5, 8.5, 6, '2026-07-22', 'Jasur Toshmatov', 'My goal was 8.0+. Every Writing essay was checked twice, and in Speaking we worked from the band descriptors. The result — 8.5.', null, null, true, true, true),
  ('demo-009', 'shahzod-raximov', 'Shahzod Raximov', null, 'IELTS', 4.5, 6.5, 8, '2025-02-25', 'Dilnoza Rahimova', 'This record demonstrates missing consent: it does not appear anywhere on the website.', null, null, true, false, true),
  ('demo-010', 'aziza-tursunova', 'Aziza Tursunova', null, 'SAT', 1150, 1480, 7, '2025-05-03', 'Malika Yusupova', 'Math was my strong side, but Reading & Writing was low. Weekly Digital SAT practice tests and error analysis led to a 330-point gain.', null, null, true, true, true),
  ('demo-011', 'bobur-xolmatov', 'Bobur Xolmatov', null, 'SAT', 1050, 1390, 9, '2026-03-12', 'Malika Yusupova', 'I needed the SAT to apply to US universities. A step-by-step plan and mock tests paid off.', null, null, true, true, true),
  ('demo-012', 'diyora-abdullayeva', 'Diyora Abdullayeva', null, 'Mathematics', 58, 93, 6, '2024-06-28', 'Malika Yusupova', 'I used to be afraid of maths. Because topics were explained from scratch with examples, I now enjoy the subject.', null, null, true, true, true),
  ('demo-013', 'javohir-sobirov', 'Javohir Sobirov', null, 'Mathematics', 64, 88, 5, '2025-07-10', 'Bekzod Aliyev', 'While preparing for entrance exams I took a test every week and tracked my results.', null, null, true, true, true),
  ('demo-014', 'sevara-ismoilova', 'Sevara Ismoilova', null, 'General English', 2, 4, 10, '2024-12-01', 'Bekzod Aliyev', 'I started at A2 and reached B2. Now I’m ready to move to an IELTS group.', null, null, true, true, true),
  ('demo-015', 'timur-yoldoshev', 'Timur Yo‘ldoshev', null, 'General English', 3, 5, 8, '2023-10-21', 'Bekzod Aliyev', 'I needed to speak fluently for work. The Speaking clubs were the most useful.', null, null, false, true, true)
on conflict (id) do nothing;

insert into public.timeline_years (year, title, milestones, is_demo) values
  (2023, 'The beginning', array['The centre opened in Karshi', 'First IELTS and General English groups', 'First mock exam day']::text[], true),
  (2024, 'A year of growth', array['Mathematics programme launched', 'Weekly Speaking club', 'Teaching team expanded']::text[], true),
  (2025, 'New programmes', array['SAT preparation course opened', 'Certificate-based result verification introduced', 'Intensive summer groups']::text[], true),
  (2026, 'Wall of Fame', array['Open, verifiable results platform', 'Consent-based publishing policy', 'Online mock-test system']::text[], true)
on conflict (year) do nothing;

update public.site_settings set brand = '{"name":"Dream Zone","tagline":"Wall of Fame","foundedYear":2023,"city":"Karshi","phone":"+998 95 150 16 66","telegram":"https://t.me/dreamzone_edu","instagram":"@dreamzone_edu","address":"Karshi, Pakhtazar neighbourhood","mapsUrl":"https://yandex.uz/maps/org/dream_zone_lc/79361281394/","mapsQuery":"Dream Zone, Pakhtazar, Karshi, Uzbekistan","workingHours":"Mon–Sat, 09:00–20:00"}'::jsonb where id = 1;


-- ===== 0004_thanks.sql =====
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
