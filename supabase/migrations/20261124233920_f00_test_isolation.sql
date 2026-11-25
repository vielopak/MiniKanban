-- Minimalny zasób do testów izolacji w osobnym projekcie deweloperskim.
create table public.f00_isolation_probe (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id),
  marker text not null
);

alter table public.f00_isolation_probe enable row level security;
revoke all on public.f00_isolation_probe from anon, authenticated;
grant select, insert, update on public.f00_isolation_probe to authenticated;

create policy "f00_select_own" on public.f00_isolation_probe
  for select to authenticated using (owner_id = auth.uid());
create policy "f00_insert_own" on public.f00_isolation_probe
  for insert to authenticated with check (owner_id = auth.uid());
create policy "f00_update_own" on public.f00_isolation_probe
  for update to authenticated using (owner_id = auth.uid())
  with check (owner_id = auth.uid());
