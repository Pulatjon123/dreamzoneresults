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
