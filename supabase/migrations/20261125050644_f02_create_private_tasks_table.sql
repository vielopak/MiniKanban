create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id),
  title text not null,
  description text not null,
  due_date date,
  status text not null default 'Nowe' check (status in ('Nowe', 'Realizowane', 'Wykonane')),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reminder_days integer check (reminder_days is null or reminder_days >= 0),
  reminder_active boolean not null default false
);

create index tasks_owner_id_idx on public.tasks(owner_id);
alter table public.tasks enable row level security;
revoke all on public.tasks from public, anon, authenticated;
grant select on public.tasks to authenticated;
grant select, insert, delete on public.tasks to service_role;

create policy tasks_select_own on public.tasks
  for select to authenticated
  using ((select auth.uid()) = owner_id);
