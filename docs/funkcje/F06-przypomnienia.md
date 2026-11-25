# F06 · Przypomnienia
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → Wysoki — dostęp, zapis lub złożone przypadki brzegowe.
**Zależy od:** F05 · **Źródło:** brief, specyfikacja sekcje 10–11, decyzje właściciela.

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcje 5–7, 9, 11–12 · odpowiednia część docs/plan.md · DESIGN.md przed pracą nad interfejsem · docs/brief.md: Powiadomienia w MVP.

## Cel i dane
Jedno ustawienie na zadanie: nieujemna liczba dni przed terminem i aktywność; przypomnienia wyłącznie w aplikacji. Dostęp wyłącznie właściciela z tożsamością wynikającą z sesji.

## Kryteria akceptacji
- F06-KA1 [test, ręcznie]: Dla zadania z dzisiejszym lub przyszłym terminem ustawia się 0 lub 1 dzień; bez terminu, po terminie ani dla wykonanego aktywacja jest niedostępna; dezaktywacja zawsze możliwa.
- F06-KA2 [test, ręcznie]: Dla zadania Nowe lub Realizowane przypomnienie pokazuje temat i termin od terminu minus liczba dni do terminu włącznie; 0 to tylko dzień terminu.
- F06-KA3 [test, ręcznie]: Przypomnienie pojawia się przy uruchomieniu lub w trakcie działania po spełnieniu warunków najwyżej raz dziennie na każdym urządzeniu niezależnie.
- F06-KA4 [test, ręcznie]: Usunięcie, wykonanie, brak lub upływ terminu wstrzymuje nowe przypomnienia bez zmiany aktywności przed usunięciem; po zmianie statusu z Wykonane lub przywróceniu terminu aktywne przypomnienie może pojawić się ponownie.
- F06-KA5 [test, ręcznie]: Wyświetlone przypomnienie zostaje mimo zmian, także usunięcia i wykonania, do zamknięcia, odświeżenia lub wyjścia; zamknięcie nie dezaktywuje (A3).
- F06-KA6 [test, ręcznie]: Przy przejściu dnia widoczne przypomnienie nie jest dublowane; po zamknięciu i ponownym uruchomieniu w nowym dniu pojawia się ponownie, jeśli warunki nadal spełnione.
- F06-KA7 [test, ręcznie]: Konto B nie odczytuje ani nie zmienia ustawień A poza UI; błąd zapisu nie potwierdza sukcesu i zachowuje wpisy.
- F06-KA8 [test, ręcznie]: Gdy lokalna pamięć wyświetleń jest niedostępna, aplikacja pokazuje błąd i nie wyświetla nowych przypomnień; po przywróceniu pamięci znów ocenia warunki i dzienny limit (DEC-13).

## Przypadki brzegowe i błędy
Po odświeżeniu lub ponownym uruchomieniu tego samego dnia nie wyświetlać ponownie. Błąd pamięci nie zmienia ustawień przypomnienia ani nie usuwa już wyświetlonego przypomnienia. Zmiana terminu zachowuje liczbę dni; lokalna data urządzenia. Powiadomienia poza aplikacją i obsługa stref poza zakresem.
Błąd zapisu lub usługi widzi użytkownik; wpisy zostają, sukcesu i automatycznego ponowienia nie ma. Log techniczny bez danych użytkownika. Jedno działanie nie tworzy niezamierzonych duplikatów.

## Ochrona danych
P1; wyłącznie fikcyjne konta A i B. Nie logować treści zadań, danych kont ani sekretów. Sprawdzić N1–N4 i dostęp poza interfejsem.

## Jak sprawdzić ręcznie
Na fikcyjnych kontach A i B wykonaj kryteria, sprawdź błąd połączenia i ponowny odczyt; polecenia i dokładny przebieg przygotuje plan Fazy A.

