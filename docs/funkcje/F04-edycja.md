# F04 · Edycja i usuwanie zadania
**Status:** w toku — formularz, adapter i polityki bazy zaimplementowane; ręczne i integracyjne testy pozostają · **Priorytet:** MVP-1 · **Złożoność:** wysoka → Wysoki — aktualizacja i trwałe usunięcie danych użytkownika.
**Zależy od:** F03 · **Źródło:** brief, DEC-2.

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcje 5–7, 9, 11–12 · odpowiednia część docs/plan.md · DESIGN.md przed pracą nad interfejsem.

## Cel i dane
Użytkownik edytuje własny temat, opis, termin i status albo usuwa własne zadanie po potwierdzeniu. Dostęp wynika wyłącznie z sesji.

## Kryteria akceptacji
- F04-KA1 [test, ręcznie]: Po zapisie zmienione pola są widoczne, status jest we właściwej kolumnie, czas utworzenia pozostaje bez zmian, a czas modyfikacji jest zaktualizowany.
- F04-KA2 [test, ręcznie]: Pusty temat lub opis i same znaki interpunkcyjne blokują zapis; „Anuluj” nie zapisuje zmian.
- F04-KA3 [test, ręcznie]: „Usuń” prosi o potwierdzenie; potwierdzenie usuwa zadanie i wraca do tablicy, a anulowanie pozostawia je bez zmian w szczegółach.
- F04-KA4 [test]: Konto B ani niezalogowany nie odczytują, nie edytują ani nie usuwają zadania A, także poza interfejsem.
- F04-KA5 [test, ręcznie]: Błąd edycji lub usunięcia nie pokazuje sukcesu; formularz edycji zachowuje wpisy, a po ponownym odczycie zadanie ma poprzedni stan.

## Przypadki brzegowe i błędy
Podwójne potwierdzenie usunięcia nie może powodować błędu udającego sukces. Po usunięciu zadania nowe przypomnienia nie są wyświetlane, lecz już widoczne pozostaje do zamknięcia, odświeżenia lub zamknięcia aplikacji (A3). Błąd zapisu nie jest automatycznie ponawiany i nie loguje treści danych.

## Ochrona danych
P1; wyłącznie fikcyjne konta A i B. Nie logować treści zadań, danych kont ani sekretów. Sprawdzić N1–N4 i dostęp poza interfejsem.

## Jak sprawdzić ręcznie
Na fikcyjnych kontach A i B wykonaj edycję, anulowanie oraz usunięcie; sprawdź, że konto B nie może wykonać żadnej z tych operacji dla zadania A.

## Stan implementacji
- Formularz edycji zachowuje istniejące wartości i pozwala zmienić temat, opis, termin oraz status. Wspólna walidacja z F03 obowiązuje również przy edycji.
- Szczegóły mają przyciski „Edytuj” i „Usuń”. Usunięcie wymaga potwierdzenia; anulowanie zostawia widok bez zmian, a blokada w locie zapobiega wielokrotnemu żądaniu.
- Adapter nie wysyła `owner_id`, `created_at` ani `updated_at`. Polityki RLS ograniczają UPDATE i DELETE do właściciela; grant UPDATE obejmuje wyłącznie temat, opis, termin i status. Trigger bazy aktualizuje `updated_at`.
- Migracja `20261125225851_f04_edit_delete_tasks.sql` została zastosowana w projekcie testowym. Sprawdzenie metadanych potwierdziło polityki właściciela, zakaz zmiany `created_at`, trigger i brak DELETE dla anon.
- `npm test` przechodzi (19/19), build produkcyjny przechodzi. Rozszerzono `npm run test:rls` o edycję/usuwanie i próby konta B oraz klienta anonimowego; pełnego testu A/B i ręcznych scenariuszy UI nie wykonano jeszcze.
