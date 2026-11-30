alter table public.tasks
  add column version bigint not null default 1 check (version > 0);

create function public.update_task_if_version(
  task_id uuid,
  expected_version bigint,
  new_title text,
  new_description text,
  new_due_date date,
  new_status text
)
returns setof public.tasks
language sql
security invoker
set search_path = ''
as $$
  update public.tasks
  set title = new_title,
      description = new_description,
      due_date = new_due_date,
      status = new_status,
      version = version + 1
  where id = task_id and version = expected_version
  returning *;
$$;

revoke all on function public.update_task_if_version(uuid, bigint, text, text, date, text) from public, anon;
grant execute on function public.update_task_if_version(uuid, bigint, text, text, date, text) to authenticated;

create function public.bump_tasks_version()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.version := old.version + 1;
  return new;
end;
$$;

revoke all on function public.bump_tasks_version() from public, anon, authenticated;
create trigger tasks_version_on_update
before update on public.tasks
for each row execute function public.bump_tasks_version();

alter publication supabase_realtime add table public.tasks;
