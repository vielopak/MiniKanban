---
title: "F06: RPC przypomnień zachowuje granty kolumnowe"
author: Błażej
date: 2026-11-30
branch: master
id: l-4fb5bfe4
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - src/domain/taskValidation.js
  - src/features/board/BoardScreen.jsx
  - src/main.jsx
  - src/services/tasks/tasks.js
  - src/styles/main.css
  - tests/tasks.test.js
---

## Decided
Funkcja `update_task_if_version` działa jako `SECURITY INVOKER`, dlatego aktualizacja ustawień przypomnienia wymaga jawnych grantów kolumnowych. Nadajemy `UPDATE` tylko dla `reminder_days` i `reminder_active`; wersję zwiększa trigger, więc RPC nie musi modyfikować kolumny `version` bezpośrednio. Zachowuje to ograniczenia kolumnowe z F04 i politykę RLS właściciela.

## Tried and ruled out
Nie zastosowano tabelowego `GRANT UPDATE`, który sugerował komunikat PostgREST, ponieważ rozszerzałby uprawnienia na kolumny celowo ograniczone przez F04.

## Watch out
Przy dodawaniu kolumn do atomowego RPC sprawdź `has_column_privilege` dla każdej aktualizowanej kolumny; RLS nie zastępuje uprawnień SQL.

In the code: `supabase/migrations/20261130130100_f06_grant_reminder_update_columns.sql`.
