# F02 · Tablica i szczegóły
**Status:** w toku — schema, autoryzowany odczyt, tablica i szczegóły zaimplementowane; test izolacji tabeli `tasks` przeszedł; pozostaje ręczne sprawdzenie widoku · **Priorytet:** MVP-1 · **Złożoność:** średnia → Średni — odczyt i prezentacja.
**Zależy od:** F01 · **Źródło:** brief, specyfikacja sekcje 10–11, decyzje właściciela.

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcje 5–7, 9, 11–12 · odpowiednia część docs/plan.md · DESIGN.md przed pracą nad interfejsem.

## Cel i dane
Odczyt wyłącznie własnych zadań i ich szczegółów. Dostęp wyłącznie właściciela z tożsamością wynikającą z sesji.

## Kryteria akceptacji
- F02-KA1 [test, ręcznie]: Zadania widoczne w kolumnach Nowe, Realizowane i Wykonane; pusta kolumna ma komunikat.
- F02-KA2 [test, ręcznie]: Terminy od najwcześniejszego, bez terminu na końcu; przy równych terminach lub ich braku ostatnio zmodyfikowane pierwsze.
- F02-KA3 [test, ręcznie]: Wybór zadania otwiera szczegóły; na telefonie kolumny jedna pod drugą, obsługa dotykiem.
- F02-KA4 [test, ręcznie]: Konto B ani niezalogowany nie odczytują zadania A poza UI.
- F02-KA5 [test, ręcznie]: Błąd odczytu ma komunikat i nie udaje pustej tablicy.

## Przypadki brzegowe i błędy
Przy równych terminach i czasach modyfikacji dowolna kolejność.
Błąd zapisu lub usługi widzi użytkownik; wpisy zostają, sukcesu i automatycznego ponowienia nie ma. Log techniczny bez danych użytkownika. Jedno działanie nie tworzy niezamierzonych duplikatów.

## Ochrona danych
P1; wyłącznie fikcyjne konta A i B. Nie logować treści zadań, danych kont ani sekretów. Sprawdzić N1–N4 i dostęp poza interfejsem.

## Jak sprawdzić ręcznie
Na fikcyjnych kontach A i B wykonaj kryteria, sprawdź błąd połączenia i ponowny odczyt; polecenia i dokładny przebieg przygotuje plan Fazy A.

## Stan implementacji
- Dodano tabelę `tasks` z RLS, polityką odczytu wyłącznie własnych rekordów i grantem SELECT tylko dla `authenticated`; migrację zastosowano w potwierdzonym projekcie testowym.
- Dodano adapter odczytu bez przekazywania identyfikatora konta, sortowanie po terminie i dacie modyfikacji oraz widok trzech kolumn, pustego stanu, szczegółów, błędu i ręcznego ponowienia.
- Testy jednostkowe i build przechodzą. Skrypt `npm run test:rls` rozszerzono o próbę odczytu zadania A przez A, B i klienta anonimowego; właściciel ma uruchomić go po zmianie.
- Właściciel zgłosił powodzenie testu izolacji i usunięcia danych testowych po rozszerzeniu skryptu o tabelę `tasks`; rekord zadania A nie został udostępniony B ani klientowi anonimowemu, a dane testowe posprzątano.
- W repozytorium nie ma zainstalowanego Playwrighta ani odrębnego harnessu UI. Testy automatyczne obejmują logikę sortowania i adapter; ręczna kontrola widoku pozostaje do wykonania.

