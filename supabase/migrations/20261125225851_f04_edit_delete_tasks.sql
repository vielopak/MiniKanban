revoke update on table public.tasks from authenticated;
grant update (title, description, due_date, status) on table public.tasks to authenticated;
grant delete on table public.tasks to authenticated;

create policy tasks_update_own on public.tasks
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy tasks_delete_own on public.tasks
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

create function public.set_tasks_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_tasks_updated_at() from public, anon, authenticated;

create trigger tasks_updated_at
before update on public.tasks
for each row execute function public.set_tasks_updated_at();
