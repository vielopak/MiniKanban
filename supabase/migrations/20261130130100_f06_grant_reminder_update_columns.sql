grant update (reminder_days, reminder_active) on table public.tasks to authenticated;

create or replace function public.update_task_if_version(
  task_id uuid,
  expected_version bigint,
  new_title text,
  new_description text,
  new_due_date date,
  new_status text,
  new_reminder_days integer,
  new_reminder_active boolean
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
      reminder_days = new_reminder_days,
      reminder_active = new_reminder_active
  where id = task_id and version = expected_version
  returning *;
$$;

revoke all on function public.update_task_if_version(uuid, bigint, text, text, date, text, integer, boolean) from public, anon;
grant execute on function public.update_task_if_version(uuid, bigint, text, text, date, text, integer, boolean) to authenticated;