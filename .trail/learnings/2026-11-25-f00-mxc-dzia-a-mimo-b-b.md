---
title: "F00: MXC działa mimo błędu starszej piaskownicy"
author: Błażej
date: 2026-11-25
branch: main
id: l-1331e3ce
scope: repo
status: active
src: agent
---

## Decided
W `.codex/config.toml` preferujemy MXC, ponieważ test profilu zakończył się powodzeniem.

## Tried and ruled out
Starszy tryb elevated zatrzymał się na niedostępnej usłudze provisioningu.

## Watch out
Odmowę odczytu sprawdzaj na niesekretnym pliku testowym; nie otwieraj `.env`.

In the code: `.codex/config.toml` — profil `minikanban` i `prefer_mxc`.
