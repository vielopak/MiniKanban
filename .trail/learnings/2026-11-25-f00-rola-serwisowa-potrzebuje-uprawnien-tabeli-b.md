---
title: "F00: Rola serwisowa potrzebuje uprawnień tabeli"
author: Błażej
date: 2026-11-25
branch: main
id: l-5bfbb15a
scope: repo
status: active
src: agent
touches:
  - docs/plan.md
---

## Decided
Rola `service_role` w tabeli `public.f00_isolation_probe` potrzebuje uprawnień `SELECT` i `DELETE`, aby posprzątać fikcyjne rekordy po teście.

## Tried and ruled out
Samo pomijanie RLS nie wystarczyło: brak uprawnień tabeli blokował usunięcie rekordów, a klucz obcy uniemożliwiał usunięcie powiązanych kont testowych.

## Watch out
Po zmianach migracji tabel testowych sprawdzaj zarówno izolację dwóch kont, jak i sprzątanie utworzonych danych.
