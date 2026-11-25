alter table public.tasks
  add constraint tasks_title_nonblank_alphanumeric
    check (btrim(title) <> '' and title ~ '[[:alnum:]]'),
  add constraint tasks_description_nonblank_alphanumeric
    check (btrim(description) <> '' and description ~ '[[:alnum:]]');

grant insert on public.tasks to authenticated;

create policy tasks_insert_own on public.tasks
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);
