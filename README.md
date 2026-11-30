# MiniKanban
Prywatna tablica Kanban do zapisywania zadań, terminów i przypomnień.

Konta zakłada właściciel przez panel Supabase; użytkownicy logują się e-mailem i hasłem o długości co najmniej 6 znaków (DEC-16, DEC-17). Istniejący projekt testowy Supabase pozostaje środowiskiem wyłącznie dla fikcyjnych danych.

## Wypróbuj
MVP nie jest jeszcze zbudowane ani opublikowane. Prototyp: prototyp/index.html; używa lokalnych danych i nie realizuje całego zakresu MVP.

## Główna ścieżka
Użytkownik loguje się na koncie założonym przez właściciela, dodaje zadanie, przegląda je na drugim urządzeniu, edytuje je, usuwa albo otrzymuje przypomnienie w aplikacji.

## Stan funkcji
| ID | Funkcja | Priorytet | Status | Weryfikacja |
|---|---|---|---|---|
| F00 | Fundament | MVP-1 | zrobione | PASS — raport Fazy C: `docs/weryfikacja/F00.md` |
| F01 | Konto | MVP-1 | zrobione — logowanie, odczyt sesji, wylogowanie i izolacja dostępu | PASS funkcji: właściciel potwierdził obsługę logowania, wylogowania, błędów i brak hasła w logach; Auth blokuje hasła <6 znaków; test integracyjny potwierdził brak dostępu anonimowego, odmowę rejestracji, izolację A/B i sprzątnięcie danych. Po 150 błędnych hasłach w ciągu 5 minut z jednego IP poprawne hasło nadal pozwoliło się zalogować; wynik może odpowiadać domyślnemu limitowi tokenów Supabase i burstowi. |
| F02 | Tablica i szczegóły | MVP-1 | w toku — trzy kolumny, sortowanie i widok szczegółów zaimplementowane | 8 testów jednostkowych i build przechodzą; migracja `tasks` z RLS zastosowana, właściciel potwierdził test A/B i klienta anonimowego wraz ze sprzątnięciem; ręczny test widoku odłożony do czasu implementacji F03 |
| F03 | Dodawanie | MVP-1 | w toku — formularz, walidacja i adapter zapisu zaimplementowane | testy jednostkowe rozszerzone; migracja i test izolacji INSERT A/B/anonim wymagają jeszcze weryfikacji |
| F04 | Edycja i usuwanie zadania | MVP-1 | w toku — formularz edycji, potwierdzane usuwanie i zabezpieczenia RLS dodane | 19 testów jednostkowych i build przechodzą; migracja zastosowana w projekcie testowym; integracyjny test A/B i ręczna kontrola UI pozostają |
| F05 | Synchronizacja | MVP-1 | implementacja w repozytorium, migracja zastosowana w projekcie testowym; właściciel potwierdził, że tablica się ładuje | 21/21 testów jednostkowych PASS; właściciel potwierdził powodzenie testu izolacji i sprzątnięcia danych; build blokuje EPERM Vite; CAS poza UI i dwa urządzenia pozostają |
| F06 | Przypomnienia | MVP-1 | implementacja gotowa, weryfikacja otwarta — ustawienia, lokalny limit dzienny i migawki przypomnień | 26/26 testów jednostkowych i build PASS; migracje F06 zastosowane w projekcie testowym; test izolacji i sprzątnięcia danych potwierdzony; właściciel potwierdził poprawiony zapis i widoczne przypomnienie; ręczne scenariusze F06 pozostają |
| F07 | Usuwanie konta i danych | Później | poza MVP | nie wykonano |

## Zmiany względem specyfikacji
Brak zmian względem bieżącej wersji specyfikacji.

## Znane ograniczenia
MVP nie jest ukończone. F02 nadal wymaga ręcznej weryfikacji widoku; właściciel odłożył ją do czasu implementacji F03. F03 ma formularz, adapter i migrację w repozytorium, ale migrację/test RLS INSERT należy jeszcze sprawdzić. F05 ma implementację w repozytorium, migracja jest zastosowana w potwierdzonym projekcie testowym, a właściciel potwierdził poprawne ładowanie tablicy oraz powodzenie testu izolacji i sprzątnięcia danych testowych. Pozostają testy CAS poza UI i synchronizacji dwóch urządzeń, również po rozłączeniu. F06 ma ustawienia, lokalny dzienny limit i migawki przypomnień; testy i build przechodzą, migracje F06 zastosowano w projekcie testowym, a właściciel potwierdził test izolacji i sprzątnięcie danych. Po błędzie 42501 poprawiono granty kolumnowe; właściciel potwierdził udany zapis i wyświetlone przypomnienie. Ręczne scenariusze F06 pozostają. Wyników scenariuszy testu prototypu nie zapisano. Konta wymagają ręcznego założenia przez właściciela; usuwanie konta i danych (F07) pozostaje poza MVP. Minimum 6 znaków jest krótsze niż rekomendowane przez Supabase 8; przed prawdziwymi danymi trzeba ponownie ocenić to ryzyko. Po 150 błędnych hasłach w 5 minut z jednego IP poprawne hasło nadal pozwoliło się zalogować. Supabase dokumentuje domyślny limit endpointu tokenów 150 żądań na 5 minut i burst do 30; bieżących ustawień projektu nie sprawdzono, a ich wystarczalność trzeba ocenić przed prawdziwymi danymi.

## Bezpieczeństwo i dane
Poziom P1. Bramka prawdziwych danych pozostaje zamknięta: F07 jest poza MVP, a przed użyciem prawdziwych danych należy ją wdrożyć i sprawdzić wraz z pozostałymi warunkami bramki. Do tego czasu używać wyłącznie fikcyjnych danych i kont testowych. Weryfikacja MVP niewykonana.

## Jak uruchomić lokalnie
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
