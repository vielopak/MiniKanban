# F00 · Fundament
**Status:** zrobione — oczekuje niezależnej weryfikacji Fazy C · **Priorytet:** MVP-1 · **Złożoność:** wysoka → Wysoki — dostęp, zapis lub złożone przypadki brzegowe.
**Zależy od:** — · **Źródło:** brief, specyfikacja sekcje 10–11, decyzje właściciela.

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcje 5–7, 9, 11–12 · odpowiednia część docs/plan.md · DESIGN.md przed pracą nad interfejsem.

## Cel i dane
Osobny projekt deweloperski Supabase w chmurze, w regionie UE według planu. Test izolacji tworzy krótkotrwałe fikcyjne konta A i B oraz po jednym rekordzie minimalnego zasobu, sprawdza dostęp i usuwa je po teście. Osobny zestaw trwałych danych startowych nie jest wymagany. Dostęp wyłącznie właściciela z tożsamością wynikającą z sesji.

## Kryteria akceptacji
- F00-KA1 [test, ręcznie]: Aplikacja uruchamia się lokalnie, a testy jednostkowe jednym poleceniem; `npm run test:rls` tworzy, sprawdza i usuwa fikcyjne konta A/B oraz ich rekordy testowe.
- F00-KA2 [test, ręcznie]: .env ignorowany, .env.example bez wartości; blokada odczytu .env sprawdzona bez czytania treści.
- F00-KA3 [test, ręcznie]: Konta A i B nie uzyskują cudzych danych również poza interfejsem.
- F00-KA4 [test, ręcznie]: README opisuje uruchomienie i testy, style uwzględniają DESIGN.md.
- F00-KA5 [test]: Konta A i B mają po fikcyjnym rekordzie minimalnego zasobu; rzeczywista baza projektu testowego w chmurze nie udostępnia cudzego rekordu i odrzuca jego zmianę poza interfejsem, a właściciel odczytuje własny.

## Przypadki brzegowe i błędy
Sekrety konfiguruje właściciel; składnię blokady agenta sprawdzić w aktualnej dokumentacji.
Błąd zapisu lub usługi widzi użytkownik; wpisy zostają, sukcesu i automatycznego ponowienia nie ma. Log techniczny bez danych użytkownika. Jedno działanie nie tworzy niezamierzonych duplikatów.

## Ochrona danych
P1; wyłącznie fikcyjne konta A i B. Nie logować treści zadań, danych kont ani sekretów. Sprawdzić N1–N4 i dostęp poza interfejsem.

## Jak sprawdzić ręcznie
Na fikcyjnych kontach A i B wykonaj kryteria, sprawdź błąd połączenia i ponowny odczyt; polecenia i dokładny przebieg przygotuje plan Fazy A.

