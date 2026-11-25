-- Sprzątanie rekordów testowych wymaga uprawnień tabeli oprócz pomijania RLS.
grant select, delete on public.f00_isolation_probe to service_role;
