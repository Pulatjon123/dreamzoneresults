-- Owner role: exactly one staff member is the owner (the founder). Only the owner can add or remove admins,
-- which happens through the "manage-admins" Edge Function (it needs the service role to create logins).
alter table public.staff add column is_owner boolean not null default false;
alter table public.staff add column login text;
create unique index staff_single_owner on public.staff (is_owner) where is_owner;
