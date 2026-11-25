# F05 · Synchronizacja
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → Wysoki — dostęp, zapis lub złożone przypadki brzegowe.
**Zależy od:** F04 · **Źródło:** brief, specyfikacja sekcje 10–11, decyzje właściciela.

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcje 5–7, 9, 11–12 · odpowiednia część docs/plan.md · DESIGN.md przed pracą nad interfejsem.

## Cel i dane
Automatyczne aktualizacje zadań między urządzeniami tego samego konta. Dostęp wyłącznie właściciela z tożsamością wynikającą z sesji.

## Kryteria akceptacji
- F05-KA1 [test, ręcznie]: Zadanie dodane na telefonie pojawia się na komputerze; zmiana statusu na komputerze pojawia się na telefonie bez odświeżenia.
- F05-KA2 [test, ręcznie]: Usunięcie zadania na jednym urządzeniu usuwa je z tablicy na drugim bez odświeżenia.
- F05-KA3 [test, ręcznie]: Konto B nie odbiera zmian ani treści A przez bezpośredni dostęp lub kanał synchronizacji.
- F05-KA4 [test, ręcznie]: Błąd połączenia jest widoczny, nieudany zapis bez potwierdzenia, dane formularza pozostają.
- F05-KA5 [test, ręcznie]: Gdy dwa urządzenia otworzą tę samą wersję zadania, pierwsze zapisze zmianę, a drugie próbuje zapisać nieaktualną wersję, drugi zapis zostaje odrzucony; widać konflikt, wpisy drugiego formularza pozostają i dostępny jest ponowny odczyt aktualnej wersji (DEC-12).
- F05-KA6 [test]: Próba zapisu nieaktualnej wersji poza interfejsem nie nadpisuje pierwszej zmiany.

## Przypadki brzegowe i błędy
Po wznowieniu połączenia odczyt odzwierciedla zapisany stan. Przy konflikcie aplikacja nie ponawia zapisu automatycznie ani nie zastępuje wpisów formularza aktualną wersją bez działania użytkownika. Offline poza zakresem.
Błąd zapisu lub usługi widzi użytkownik; wpisy zostają, sukcesu i automatycznego ponowienia nie ma. Log techniczny bez danych użytkownika. Jedno działanie nie tworzy niezamierzonych duplikatów.

## Ochrona danych
P1; wyłącznie fikcyjne konta A i B. Nie logować treści zadań, danych kont ani sekretów. Sprawdzić N1–N4 i dostęp poza interfejsem.

## Jak sprawdzić ręcznie
Na fikcyjnych kontach A i B wykonaj kryteria, sprawdź błąd połączenia i ponowny odczyt; polecenia i dokładny przebieg przygotuje plan Fazy A.

