# F03 · Dodawanie
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → Wysoki — dostęp, zapis lub złożone przypadki brzegowe.
**Zależy od:** F02 · **Źródło:** brief, specyfikacja sekcje 10–11, decyzje właściciela.

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcje 5–7, 9, 11–12 · odpowiednia część docs/plan.md · DESIGN.md przed pracą nad interfejsem.

## Cel i dane
Tworzenie zadania: temat, opis, opcjonalny termin, status Nowe i właściciel z sesji. Dostęp wyłącznie właściciela z tożsamością wynikającą z sesji.

## Kryteria akceptacji
- F03-KA1 [test, ręcznie]: Temat „Naprawić lampę” i opis „Sprawdzić żarówkę” zapisują zadanie w Nowe, daty utworzenia i modyfikacji są równe.
- F03-KA2 [test, ręcznie]: Puste pola i same znaki interpunkcyjne blokują zapis; „ą” i „2” są poprawne.
- F03-KA3 [test, ręcznie]: Zapis z terminem i bez terminu jest możliwy; Anuluj nie tworzy zadania.
- F03-KA4 [test, ręcznie]: Konto B i niezalogowany nie tworzą zadania dla konta A poza UI.
- F03-KA5 [test, ręcznie]: Błąd zapisu zachowuje formularz i nie pokazuje sukcesu.

## Przypadki brzegowe i błędy
Identyczne zadania dozwolone; podwójne kliknięcie jednego zapisu nie tworzy dwóch. Przypomnienia dodaje F06.
Błąd zapisu lub usługi widzi użytkownik; wpisy zostają, sukcesu i automatycznego ponowienia nie ma. Log techniczny bez danych użytkownika. Jedno działanie nie tworzy niezamierzonych duplikatów.

## Ochrona danych
P1; wyłącznie fikcyjne konta A i B. Nie logować treści zadań, danych kont ani sekretów. Sprawdzić N1–N4 i dostęp poza interfejsem.

## Jak sprawdzić ręcznie
Na fikcyjnych kontach A i B wykonaj kryteria, sprawdź błąd połączenia i ponowny odczyt; polecenia i dokładny przebieg przygotuje plan Fazy A.

