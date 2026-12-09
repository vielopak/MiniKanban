# MiniKanban
Prywatna tablica Kanban do zapisywania zadań, terminów i przypomnień.

Konta zakłada właściciel przez panel Supabase; użytkownicy logują się e-mailem i hasłem o długości co najmniej 6 znaków (DEC-16, DEC-17). Istniejący projekt testowy Supabase pozostaje środowiskiem wyłącznie dla fikcyjnych danych.

## Wypróbuj
MVP jest zbudowane i opublikowane: [Otwórz MiniKanban](https://minikanban-production.up.railway.app/). Aplikacja korzysta z Supabase do logowania, przechowywania zadań i synchronizacji. Prototyp w `prototyp/index.html` jest wcześniejszym, lokalnym modelem interfejsu.

## Główna ścieżka
Użytkownik loguje się na koncie założonym przez właściciela, dodaje zadanie, przegląda je na drugim urządzeniu, edytuje je, usuwa albo otrzymuje przypomnienie w aplikacji.

## Stan funkcji
| ID | Funkcja | Priorytet | Status | Weryfikacja |
|---|---|---|---|---|
| F00 | Fundament | MVP-1 | zrobione | PASS — raport Fazy C: `docs/weryfikacja/F00.md` |
| F01 | Konto | MVP-1 | zrobione — logowanie, odczyt sesji, wylogowanie i izolacja dostępu | PASS funkcji: właściciel potwierdził obsługę logowania, wylogowania, błędów i brak hasła w logach; Auth blokuje hasła <6 znaków; test integracyjny potwierdził brak dostępu anonimowego, odmowę rejestracji, izolację A/B i sprzątnięcie danych. Po 150 błędnych hasłach w ciągu 5 minut z jednego IP poprawne hasło nadal pozwoliło się zalogować; wynik może odpowiadać domyślnemu limitowi tokenów Supabase i burstowi. |
| F02 | Tablica i szczegóły | MVP-1 | zbudowane — trzy kolumny, sortowanie i widok szczegółów | Implementacja i migracja `tasks` z RLS; testy jednostkowe oraz test izolacji potwierdzone |
| F03 | Dodawanie | MVP-1 | zbudowane — formularz, walidacja i zapis zadania | Formularz, adapter zapisu i migracja z kontrolą właściciela |
| F04 | Edycja i usuwanie zadania | MVP-1 | zbudowane — edycja i potwierdzane usuwanie | Formularz edycji, obsługa wersji i polityki RLS |
| F05 | Synchronizacja | MVP-1 | zbudowane — aktualizacje w czasie rzeczywistym i ochrona przed nadpisaniem zmian | Supabase Realtime oraz zapis warunkowy na podstawie wersji zadania |
| F06 | Przypomnienia | MVP-1 | zbudowane — przypomnienia w aplikacji na podstawie terminu | Konfiguracja przypomnienia dla zadania, limit jednego wyświetlenia dziennie na urządzeniu |
| F07 | Usuwanie konta i danych | Później | poza MVP | nie wykonano |

## Zmiany względem specyfikacji
Brak zmian względem bieżącej wersji specyfikacji.

## Znane ograniczenia
Aplikacja jest wdrożona pod adresem produkcyjnym. Zakres MVP obejmuje logowanie bez samodzielnej rejestracji, prywatne zadania, dodawanie i edycję, usuwanie, synchronizację w czasie rzeczywistym oraz przypomnienia w aplikacji. Usuwanie konta i powiązanych danych (F07) pozostaje poza MVP. Weryfikacja niezależna Fazy C i część ręcznych scenariuszy nie zostały udokumentowane jako zakończone; publikacja nie oznacza ich zaliczenia. Wyników scenariuszy testu prototypu nie zapisano. Konta wymagają ręcznego założenia przez właściciela. Minimum 6 znaków jest krótsze niż rekomendowane przez Supabase 8; przed prawdziwymi danymi trzeba ponownie ocenić to ryzyko. Po 150 błędnych hasłach w 5 minut z jednego IP poprawne hasło nadal pozwoliło się zalogować. Supabase dokumentuje domyślny limit endpointu tokenów 150 żądań na 5 minut i burst do 30; bieżących ustawień projektu nie sprawdzono, a ich wystarczalność trzeba ocenić przed prawdziwymi danymi.

## Bezpieczeństwo i dane
Poziom P1. Bramka prawdziwych danych pozostaje zamknięta: F07 jest poza MVP, a przed użyciem prawdziwych danych należy ją wdrożyć i sprawdzić wraz z pozostałymi warunkami bramki. Do tego czasu używać wyłącznie fikcyjnych danych i kont testowych. Niezależna weryfikacja MVP pozostaje do wykonania.
`r`n## Jak uruchomić lokalnie
F00 jest zrobione i oczekuje niezależnej weryfikacji. Podstawowy ekran aplikacji jest dostępny lokalnie: po `npm install` uruchom `npm run dev`, a testy jednostkowe poleceniem `npm test`. F01: `npm test` przechodzi; build sprawdzono z pustym katalogiem env przez `MINIKANBAN_TEST_ENV_DIR` (zwykłe `npm run build` może wymagać `.env.local`, którego agent nie odczytuje). Test RLS z dwiema rzeczywistymi sesjami potwierdził izolację; pełne powtórzenie po poprawce sprzątania przeszło łącznie z usunięciem utworzonych kont i rekordów. Profil `.codex/config.toml` preferuje MXC i odmawia odczytu `.env` oraz lokalnych wariantów. Mechanizm odmowy sprawdzono na niesekretnym `.env.example` z tymczasową regułą deny: odczyt został odrzucony, a po usunięciu reguły publiczny szablon znów był czytelny. Rzeczywistych sekretów nie odczytywano.

Migrację testu izolacji zastosowano w potwierdzonym projekcie `cullnxchimxdrgvnwfab`. Sprawdzenie z symulowanymi tożsamościami nie zastępuje testu rzeczywistych sesji. Właściciel potwierdził odpowiedź usługi Auth tego projektu.

Testy integracyjne korzystają z osobnego projektu testowego Supabase w chmurze, wyłącznie z fikcyjnymi danymi i kontami; wymagają połączenia z internetem. Lokalny Docker i Supabase CLI nie są wymagane dla tej ścieżki. Właściciel sam konfiguruje wartości poza repozytorium; nigdy nie przekazuje agentowi haseł ani kluczy. Właściciel potwierdził powodzenie testu dwóch rzeczywistych sesji Auth/RLS wraz z usunięciem danych utworzonych przez test. Pozostałe kroki F00 wymagają osobnej weryfikacji.

### Projekt Supabase do testów

Wskazany projekt deweloperski ma adres `https://cullnxchimxdrgvnwfab.supabase.co`. Właściciel sam aktualizuje `.env.local`: wpisuje ten adres jako `VITE_SUPABASE_URL` oraz klucz **publishable tego projektu** jako `VITE_SUPABASE_PUBLISHABLE_KEY`. Klucz publiczny znajduje się w panelu Supabase w sekcji Connect lub API Keys. Nie należy wpisywać tam klucza `secret` ani `service_role`. Plik `.env.local` pozostaje poza repozytorium i poza dostępem agenta.

Adapter `src/services/supabase/client.js` przygotowuje klienta na podstawie przekazanych wartości. Pakiet klienta zapisano w `package.json` i pliku blokady; F01 przekazuje do adaptera `import.meta.env.VITE_SUPABASE_URL` i `import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY`. Samo utworzenie klienta nie weryfikuje dostępu ani polityk RLS.

Po uzupełnieniu `.env.local` właściciel może uruchomić `npm run check:supabase` w katalogu projektu. Test sprawdza odpowiedź usługi Auth wskazanego projektu testowego; nie wypisuje klucza ani danych i nie sprawdza dostępu do tabel lub polityk RLS. Wynik można przekazać bez treści pliku konfiguracyjnego.

Weryfikacja dwóch rzeczywistych sesji: właściciel uruchamia `npm run test:rls` w interaktywnym terminalu i na prośbę programu wpisuje niewidoczny **klucz secret wyłącznie projektu testowego**. Nie należy wpisywać go w rozmowie ani zapisywać w repozytorium. Skrypt sprawdza adres projektu, próbuje odczytu i zapisu bez sesji, sprawdza odmowę samodzielnej rejestracji, tworzy dwa fikcyjne konta i rekordy oraz testuje odczyt, aktualizację i usuwanie cudzych rekordów. Na koniec usuwa utworzone rekordy i konta. Jeśli zgłosi błąd sprzątania lub zostanie przerwany, właściciel sprawdza pozostałe dane testowe w panelu; skrypt nie czyści całej bazy. Test wymaga sieci. Pełne powtórzenie po poprawce sprzątania przeszło; skrypt zapewnia cały zestaw danych potrzebny F00.

## Dokumentacja

Wnioski z pracy z agentem: `.trail/learnings/` (Trail-code)
Brief: docs/brief.md; prototyp: prototyp/; wnioski: docs/wnioski-z-testow.md; specyfikacja: docs/specyfikacja.md; karty: docs/funkcje/; plan techniczny do przeglądu: docs/plan.md. Raporty weryfikacji powstaną w Fazie C.
