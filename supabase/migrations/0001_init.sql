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
