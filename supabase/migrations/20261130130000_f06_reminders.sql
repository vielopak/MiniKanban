drop function public.update_task_if_version(uuid, bigint, text, text, date, text);

create function public.update_task_if_version(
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
      reminder_active = new_reminder_active,
      version = version + 1
  where id = task_id and version = expected_version
  returning *;
$$;

revoke all on function public.update_task_if_version(uuid, bigint, text, text, date, text, integer, boolean) from public, anon;
grant execute on function public.update_task_if_version(uuid, bigint, text, text, date, text, integer, boolean) to authenticated;

create or replace function public.validate_reminder_activation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.reminder_active and not old.reminder_active and (
    new.due_date is null or new.due_date < (now() at time zone 'UTC')::date or new.status = 'Wykonane'
  ) then
    raise exception 'Nie można aktywować przypomnienia dla tego zadania';
  end if;
  if new.reminder_days is not null and new.reminder_days < 0 then
    raise exception 'Liczba dni przypomnienia nie może być ujemna';
  end if;
  return new;
end;
$$;

revoke all on function public.validate_reminder_activation() from public, anon, authenticated;
create trigger tasks_validate_reminder_activation
before update on public.tasks
for each row execute function public.validate_reminder_activation();

create or replace function public.validate_new_reminder()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.reminder_active and (
    new.due_date is null or new.due_date < (now() at time zone 'UTC')::date or new.status = 'Wykonane'
  ) then
    raise exception 'Nie można aktywować przypomnienia dla tego zadania';
  end if;
  if new.reminder_days is not null and new.reminder_days < 0 then
    raise exception 'Liczba dni przypomnienia nie może być ujemna';
  end if;
  return new;
end;
$$;

revoke all on function public.validate_new_reminder() from public, anon, authenticated;
create trigger tasks_validate_new_reminder
before insert on public.tasks
for each row execute function public.validate_new_reminder();
