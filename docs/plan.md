# Plan techniczny MiniKanban — Faza A

Stan na 25.11.2026 · specyfikacja v15 · plan do ponownego przeglądu po DEC-16 i DEC-17; F00 zweryfikowane.

## Przegląd specyfikacji: do ponownej oceny

Poprzedni wynik FAIL dotyczył także wymagań wyłączonych decyzjami DEC-14 i DEC-15. Nowego pełnego przeglądu nie przeprowadzono.

- **F01 — zmiana zakresu:** DEC-16 rozstrzyga Q1: właściciel ręcznie zakłada konta w panelu Supabase, a użytkownik loguje się e-mailem i hasłem. DEC-17 rozstrzyga Q2: minimum 6 znaków bez wcześniejszych progów 12/64. Formularz rejestracji i linki potwierdzenia adresu nie należą do F01.
- **F05 — rozstrzygnięte:** odrzucić nieaktualny zapis, zachować formularz i umożliwić ponowny odczyt (DEC-12).
- **F00/F01 — rozstrzygnięte:** F00 użyje minimalnego zasobu testowego, fikcyjnych kont i rzeczywistej bazy osobnego projektu testowego Supabase w chmurze do testu izolacji; sama atrapa nie jest dowodem RLS.
- **Pozostałe ostrzeżenia:** minimum 6 znaków jest poniżej rekomendowanego przez Supabase progu 8 (R4); definicja litery/cyfry musi być taka sama w UI i bazie; konflikt wersji przy zapisie i odzyskiwanie po zerwaniu synchronizacji wymagają testu. Wyniki testów z ludźmi nie są znane, a termin 26.11.2026 nie wystarcza na pełne F00–F06. MVP na razie wyłącznie na fikcyjnych danych; F07 i pozostałe warunki bramki są konieczne przed prawdziwymi danymi.

## Kierunek i usługi

Propozycja techniczna: TypeScript, React i Vite dla aplikacji webowej; Supabase Auth, PostgreSQL i Realtime; Vitest i Testing Library do logiki i komponentów, Playwright do scenariuszy przeglądarkowych, testy RLS na osobnym projekcie testowym Supabase w chmurze. Wersje zależności przypiąć w lockfile przy F00. Hosting statyczny: Cloudflare Pages Free jako kandydat, bez publikacji w tej fazie; ostatecznie zweryfikować warunki, ustawienia prywatności i przetwarzanie danych przed wdrożeniem. Nie używać kodu prototypu. Wspierane cele testowe: aktualne stabilne Chrome/Edge, Firefox oraz Safari/iOS Safari i Chrome na Androidzie; dokładną macierz i urządzenia potwierdzić przed F00.

Supabase: potwierdzony projekt testowy `cullnxchimxdrgvnwfab` działa w regionie UE Irlandia `eu-west-1`, a wcześniejsza propozycja Frankfurtu nie odpowiada istniejącemu projektowi. Dwa rozdzielone projekty w razie przyszłej produkcji, bez dostępu agenta do produkcji. Free obejmuje dwa aktywne projekty, a Realtime Postgres Changes — według cennika — 200 jednoczesnych połączeń i 2 mln wiadomości miesięcznie. Limity są współdzielone i podlegają zmianie; nie gwarantują dostępności. [Regiony](https://supabase.com/docs/guides/platform/regions), [rozliczenia](https://supabase.com/docs/guides/platform/billing-on-supabase), [cennik](https://supabase.com/pricing).

Auth: w panelu Supabase właściciel ręcznie zakłada wyłącznie fikcyjne konta testowe. Samodzielna rejestracja jest wyłączona na poziomie usługi i odmowa została sprawdzona poza UI. Auth egzekwuje minimum 6 znaków; sprawdzenie granicy 5/6 poza interfejsem pominięto, bo panel blokuje krótsze hasła. Nie skonfigurowano osobnego limitu błędnych prób na konto; Auth stosuje limity żądań oparte na IP, a dokumentacja podaje domyślne limity dla endpointów logowania i tokenów. Wartości bieżące projektu nie były sprawdzane ani zmieniane; przed prawdziwymi danymi ocenić ich wystarczalność. Nie logować ani nie ujawniać haseł. [Użytkownicy Auth](https://supabase.com/docs/guides/auth/users), [konfiguracja Auth](https://supabase.com/docs/guides/auth/general-configuration), [limity Auth](https://supabase.com/docs/guides/auth/rate-limits), [bezpieczeństwo haseł](https://supabase.com/docs/guides/auth/password-security).

## Struktura i granice odpowiedzialności

Proponowane miejsca: `src/app/` na nawigację i stan sesji, `src/features/` na widoki kart, `src/domain/` na czystą walidację, sortowanie i reguły przypomnień, `src/services/` na jedyne adaptery Auth, bazy i Realtime, `src/styles/` na wartości DESIGN.md, `supabase/migrations/` na schemat i polityki, `tests/` na integracyjne i przeglądarkowe. Poczta ma osobną granicę usługową. Widoki nie komunikują się bezpośrednio z bazą ani dostawcą poczty. W testach zastępować adaptery atrapami, a polityki sprawdzać dodatkowo na rzeczywistej bazie projektu testowego w chmurze.

## Model techniczny i bezpieczeństwo

Konto należy do Supabase Auth. Tabela `tasks`: UUID, `owner_id` z sesji, `title`, `description`, opcjonalna data `due_date`, status z trzech wartości, `hidden`, `created_at`, `updated_at`, opcjonalne `reminder_days` i `reminder_active`. Co najwyżej jedno ustawienie przypomnienia na zadanie wynika z pól zadania; brak ustawienia i aktywność mają być rozróżnialne. Czas utworzenia i modyfikacji wyznacza baza; na utworzeniu równe. Nieujemność dni i podstawowe wymagania zapisu egzekwuje baza; polityki RLS i uprawnienia wymuszają właściciela z sesji dla odczytu i zapisu. Klient nie nadaje właściciela, czasu ani uprawnień. Migracje wersjonowane i stosowane wyłącznie do potwierdzonego projektu testowego; fikcyjne konta A i B i oddzielne rekordy testowe. Przed każdą operacją zapisu lub czyszczenia testowego potwierdzić identyfikator projektu, ograniczyć operacje do własnych fikcyjnych rekordów i nie resetować całej bazy.

`displayed` przechowywać lokalnie w przeglądarce w przestrzeni konta i identyfikatora zadania jako lokalną datę faktycznego wyświetlenia; nie synchronizować między urządzeniami, nie zapisywać treści zadania. Widoczny komunikat jest migawką w pamięci, dzięki czemu późniejsze zmiany lub usunięcie zadania nie usuwają już pokazanego. Przy wylogowaniu usuwać widoczne komunikaty; trwałość znacznika i współdzielenie profilu przeglądarki zweryfikować. Przy niedostępnej pamięci pokazać błąd i wstrzymać nowe przypomnienia do jej przywrócenia (DEC-13); wcześniej wyświetlone pozostają widoczne na dotychczasowych zasadach.

Realtime: po zdarzeniu dotyczącym własnego zadania ponownie odczytać autoryzowany stan przez adapter; uwzględnić usunięcie także przy ograniczeniach przesyłania zdarzeń DELETE. Rozłączenie sygnalizować, ponownie subskrybować i po połączeniu wykonać pełny autoryzowany odczyt; edycji w formularzu nie nadpisywać. Odróżnić błąd odczytu od pustej listy, nie potwierdzać zapisu bez odpowiedzi. [Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes).

## Kolejność i prace według kart

Statusy: F00 zrobione i zweryfikowane; F01 zrobione; F02 w toku (ręczne sprawdzenie widoku odłożone do czasu implementacji F03); F03 w toku; F04 w toku; F05 weryfikacja otwarta; F06 implementacja gotowa, weryfikacja otwarta; F07 poza MVP. Każda karta kończy się testami, aktualizacją README i planu oraz niezależną Fazą C.

### F00 — fundament · Wysoki · zrobione i zweryfikowane
`npm test`, `npm run build` i start Vite przeszły. Git ignoruje `.env` i `.env.local`; `.env.example` zawiera tylko puste wartości. Profil `.codex/config.toml` preferuje MXC i deklaruje odmowę odczytu plików środowiskowych. Test `codex sandbox -P minikanban` zwrócił `PROFILE_OK`; tymczasowa reguła deny dla publicznego `.env.example` dała odmowę odczytu (kod 1), a po jej usunięciu odczyt szablonu przeszedł (kod 0). Nie odczytywano rzeczywistych sekretów. Pierwsza próba starszego trybu elevated kończyła się błędem provisioningu; jawny test MXC poza zagnieżdżoną piaskownicą przeszedł.
Przygotowano adapter klienta Supabase, migrację minimalnego zasobu izolacji oraz szkielet aplikacji React i Vite. Właściciel potwierdził odpowiedź Auth projektu testowego `cullnxchimxdrgvnwfab`. W wycofanej transakcji sprawdzono na dwóch fikcyjnych, symulowanych tożsamościach odczyt i zmianę cudzych rekordów: wszystkie cztery sprawdzenia przeszły. `npm test` i kompilacja przeszły. Test dwóch rzeczywistych sesji także przeszedł, łącznie ze sprzątaniem utworzonych kont i rekordów, co opisuje następny akapit. `npm run test:rls` zapewnia cały potrzebny zestaw fikcyjnych danych i usuwa go po teście. Rzeczywista blokada odczytu `.env` oraz pozostałe kryteria F00 wymagają ukończenia. Lokalny `supabase/config.toml` pozostaje nieużywany.

Pierwsze uruchomienie `npm run test:rls` potwierdziło izolację dwóch rzeczywistych sesji, lecz ujawniło błąd sprzątania: `service_role` miało brakujące granty tabeli do odczytu i usuwania. Dodano i zastosowano migrację przyznającą te granty wyłącznie dla zasobu testowego, po czym usunięto dwa pozostawione fikcyjne rekordy i konta. Skrypt potwierdza teraz brak rekordów i ogłasza sukces dopiero po sprzątaniu. Pełne powtórzenie testu zakończyło się powodzeniem: obie sesje przeszły sprawdzenie izolacji, a rekordy i konta utworzone na potrzeby testu zostały usunięte. Skrypt prosi o niewyświetlany klucz secret projektu testowego i usuwa wyłącznie własne dane testowe.
1. Zachować wersjonowaną migrację i minimalny zasób testowy; `npm run test:rls` tworzy i usuwa fikcyjne konta A/B oraz ich rekordy wyłącznie w potwierdzonym projekcie testowym. Operacje sprzątania ograniczyć do rekordów i kont utworzonych przez skrypt; reset całej bazy jest zabroniony.
2. Utworzyć strukturę, przypięte zależności, konfigurację testów i adapterów; uwzględnić style DESIGN.md.
3. Zrobione: profil `.codex/config.toml` przetestowany w MXC na niesekretnym szablonie; wartości `.env` wpisuje właściciel.
4. Zrobione: test odmowy i ponownego dostępu do `.env.example`; test dwóch sesji RLS przeszedł wraz ze sprzątaniem. W Fazie C zweryfikować dowody i reguły profilu.
Pliki: `package.json`, lockfile, `src/`, `tests/`, `supabase/`, konfiguracja narzędzia, README. Brak połączenia z produkcją.

### F01 — konto · Wysoki · zrobione
1. Właściciel potwierdził minimum 6 znaków i błędy ogólne. Odmowa samodzielnej rejestracji została potwierdzona ręcznie i w teście integracyjnym. W serii 150 błędnych haseł w ciągu 5 minut z jednego IP poprawne hasło nadal pozwoliło się zalogować. Supabase dokumentuje dla endpointu tokenów limit domyślny 150 żądań na 5 minut i burst do 30, więc wynik może być z nim zgodny; bieżących ustawień projektu nie sprawdzono. Przed prawdziwymi danymi ocenić, czy limit dostawcy jest wystarczający.
2. Zrobione: adapter sesji, formularz logowania e-mailem i hasłem, wylogowanie lokalnej sesji oraz ogólne komunikaty błędów, bez formularza rejestracji. Adapter nie zapisuje danych logowania ani nie ujawnia odpowiedzi dostawcy w komunikacie. Błąd logowania można ponowić z formularza; błąd odczytu początkowej sesji ma przycisk ręcznego ponowienia, a błąd wylogowania pozostawia sesję i pokazuje komunikat.
3. Potwierdzone przez właściciela: Auth blokuje ustawienie hasła krótszego niż 6 znaków; logowanie błędnym hasłem wyświetliło komunikat błędu. Test granicy 5/6 w panelu pominięto, bo krótkiego hasła nie da się skonfigurować.
4. Właściciel potwierdził poprawne logowanie, przejście po wylogowaniu do E5 także po ponownym uruchomieniu aplikacji, awarię logowania oraz odmowę samodzielnej rejestracji; w obu przypadkach błędu pojawił się komunikat ogólny i formularz zachował wpisy. Przy błędnym haśle właściciel sprawdził, że wartość hasła nie pojawia się w konsoli przeglądarki ani terminalu Vite. Właściciel zgłosił powodzenie zaktualizowanego testu integracyjnego na dwóch rzeczywistych sesjach: niezalogowany klient nie odczytał ani nie zmienił rekordów, konta A i B nie uzyskały wzajemnego dostępu, samodzielna rejestracja została odrzucona, a dane utworzone przez test usunięto. Pozostaje potwierdzenie limitów prób logowania.
Pliki: `src/features/auth/`, `src/services/auth/`, testy Auth i konfiguracja testowa bez sekretów.

### F02 — tablica i szczegóły · Średni · w toku
1. Zrobione: utworzono tabelę `tasks`; odczyt przez rolę `authenticated` ogranicza polityka do `owner_id = auth.uid()`. Rola `service_role` ma osobne granty `SELECT`, `INSERT` i `DELETE`, potrzebne do utworzenia i posprzątania fikcyjnego zadania w teście; migrację zastosowano w potwierdzonym projekcie testowym.
2. Zrobione: adapter odczytu korzysta z klienta Supabase z sesją użytkownika, a dostęp do wierszy ogranicza polityka tabeli; osobna domena sortuje po terminie, a przy remisie i braku terminu po `updated_at` malejąco.
3. Zrobione: widok trzech kolumn, puste stany, szczegóły, układ mobilny i obsługa klawiaturą; błąd odczytu różni się od pustej tablicy i ma ręczne ponowienie.
4. Testy jednostkowe i build przechodzą. Właściciel zgłosił powodzenie rozszerzonego `npm run test:rls`: A odczytał własne zadanie, B i klient anonimowy go nie odczytali, a skrypt usunął dane testowe. Pozostaje ręczne sprawdzenie widoku.
Pliki: `src/features/board/`, `src/services/tasks/`, `src/domain/`, testy i migracja danych zadania.

### F03 — dodawanie · Wysoki · w toku
1. Ustalić wspólną definicję liter/cyfr i zweryfikować jej równoważność w UI i bazie, w tym polskie litery.
2. Zrobione w kodzie: dodano formularz i walidację tekstu oraz daty, adapter pojedynczego zapisu, domyślne wartości bazy i blokadę podwójnego wysłania; migracja egzekwuje walidację i właściciela z sesji.
3. Testy jednostkowe pokrywają walidację, polskie znaki, daty oraz błędy zapisu. Pozostaje zastosować migrację i uruchomić `npm run test:rls` na dwóch fikcyjnych kontach; sprawdzić zapis z/bez terminu, anulowanie, awarię i równość znaczników. Faza C po zamknięciu karty.
Pliki: `src/features/tasks/`, adapter zadań, migracje i testy.

### F04 — edycja i usuwanie zadania · Wysoki · w toku
1. Zrobione: dodano formularz edycji tematu, opisu, terminu i statusu; anulowanie nie zapisuje zmian, a błędy zachowują wpisane wartości.
2. Zrobione: szczegóły zawierają potwierdzane usuwanie; adapter raportuje powodzenie dopiero po zwróceniu usuniętego wiersza.
3. Migracja `20261125225851_f04_edit_delete_tasks.sql` ogranicza UPDATE do pól edytowalnych, egzekwuje własność przez RLS, blokuje zmianę `created_at` i ustawia `updated_at` triggerem. Zastosowano ją w potwierdzonym projekcie testowym.
4. Testy jednostkowe i build przechodzą. Pozostaje uruchomić `npm run test:rls` z fikcyjnymi sesjami A/B oraz ręcznie sprawdzić anulowanie, błędy, przejście statusu i usuwanie. Faza C po zamknięciu karty.
Pliki: `src/features/board/`, `src/services/tasks/`, `supabase/migrations/`, `scripts/test-rls.js` i testy.

### F05 — synchronizacja · Wysoki · implementacja gotowa, weryfikacja otwarta
1. Zrobione i zastosowane w projekcie testowym `cullnxchimxdrgvnwfab`: migracja dodaje wersję generowaną przez bazę, atomowy RPC warunkuje zapis na oczekiwanej wersji, a trigger zwiększa wersję także przy aktualizacji poza UI. RLS pozostaje wymuszony jako `security invoker`; RPC nie omija reguł właściciela. Schemat i rejestr migracji potwierdzone po zastosowaniu.
2. Zrobione w kodzie: klient subskrybuje zmiany tabeli przez kanał Realtime, po zdarzeniu ponownie pobiera autoryzowaną listę; status kanału sygnalizuje brak połączenia, a subskrypcja odtwarza się po powrocie połączenia. Otwartej edycji nie nadpisuje; konflikt zachowuje szkic i pozwala zamknąć szkic oraz odczytać aktualne dane.
3. Testy jednostkowe: 21/21 PASS. Build niezweryfikowany: Vite otrzymał `EPERM` podczas zapisu konfiguracji tymczasowej pod `node_modules/.vite-temp`. Właściciel potwierdził, że po migracji logowanie prowadzi do tablicy. Właściciel zgłosił powodzenie testu izolacji i usunięcia danych testowych; nie traktować tego jako testu CAS ani synchronizacji Realtime. Pozostają testy CAS poza UI, synchronizacja dwóch urządzeń, DELETE, utrata i powrót połączenia oraz ręczna kontrola konfliktu i formularza. Faza C po tych krokach.
Pliki: `src/services/tasks/`, `src/features/board/`, `supabase/migrations/20261130120000_f05_sync_tasks.sql` i testy.

### F06 — przypomnienia · Wysoki · implementacja gotowa, weryfikacja otwarta
1. Zrobione: formularze tworzenia i edycji zapisują ustawienie przypomnienia; widok szczegółów pokazuje aktywność i liczbę dni. Walidacja UI oraz triggery bazy blokują nową aktywację bez terminu, po terminie lub dla Wykonane, bez automatycznej zmiany zapisanej aktywności.
2. Zrobione: adapter F05 zapisuje ustawienia w atomowym RPC wersjonowanym. Migracja `20261130130000_f06_reminders.sql` dodaje argumenty i walidację bazodanową. Zastosowano ją w potwierdzonym projekcie testowym `cullnxchimxdrgvnwfab`; rejestr migracji i nowa sygnatura RPC zostały sprawdzone. Po błędzie 42501 dodano migrację `20261130130100_f06_grant_reminder_update_columns.sql`: granty ograniczono do dwóch kolumn przypomnień, a RPC polega na triggerze wersji.
3. Zrobione: przypomnienia liczą lokalne dni, zapisują wyświetlenia w pamięci przeglądarki per konto i zadanie, pokazują migawki niezależne od późniejszego usunięcia/zmiany oraz respektują limit dzienny. Awaria pamięci pokazuje błąd i wstrzymuje nowe wpisy.
4. `npm test`: 26/26 PASS; build Vite PASS. Właściciel potwierdził test izolacji i sprzątnięcie danych testowych po zastosowaniu migracji. Po poprawce grantów sprawdzono uprawnienia kolumnowe i bezpieczne wywołanie RPC; właściciel potwierdził udany zapis w aplikacji i widoczne przypomnienie. Pozostają ręczne scenariusze dwóch urządzeń, restartu, przejścia dnia, edycji i awarii pamięci oraz Faza C.
Pliki: `src/domain/reminders/`, `src/services/reminder-display/`, formularze, migracje i testy.

### F07 — usuwanie konta i danych · Później
Nie budować w MVP. Przed prawdziwymi danymi wrócić do karty, zaprojektować bezpieczne dokończenie po częściowym błędzie, unieważnienie dostępu i retencję, wdrożyć i przetestować dwa konta. Token dostępu może pozostać ważny po usunięciu konta; nie utożsamiać usunięcia z natychmiastową nieważnością tokenu. [Zarządzanie użytkownikami](https://supabase.com/docs/guides/auth/managing-user-data).

## Weryfikacja i ryzyka

Jedno polecenie testowe uruchomi testy jednostkowe i przeglądarkowe lokalnie oraz integracyjne w odizolowanym projekcie testowym Supabase w chmurze; dokumentacja poda wymagania i sposób startu. Testy integracyjne wymagają sieci i dostępności projektu. Nie logować zawartości zadań, adresów ani haseł. Kontrola ręczna: klawiatura, dotyk, układ i kontrast oraz dwa fikcyjne konta. Testy bezpieczeństwa nie zastępują niezależnej Fazy C. Ryzyka R1–R4 obowiązują; brak F07 blokuje prawdziwe dane. Termin 26.11.2026 jest zagrożony.

## Później

F07, odzyskiwanie hasła, praca offline i dostosowywanie etapów zgodnie ze specyfikacją. Automatycznej synchronizacji nie odkładać bez decyzji właściciela.

## Następny krok

Dokończyć weryfikację F05 i F06: sprawdzić CAS, synchronizację i ręczne scenariusze przypomnień na dwóch fikcyjnych kontach/urządzeniach. Test izolacji i sprzątnięcia danych testowych został potwierdzony przez właściciela. Ręczny test widoku F02 właściciel odłożył do czasu implementacji F03. Żadnych prawdziwych danych ani wdrożenia produkcyjnego.

## Pytania i blokady

1. **F01:** właściciel potwierdził, że Auth odrzuca konfigurację hasła krótszego niż 6 znaków; test granicy 5/6 w panelu pominięto z tego powodu.
2. **F01:** po 150 błędnych hasłach w ciągu 5 minut z jednego IP logowanie poprawnym hasłem powiodło się. Nie ma blokady per konto; zachowanie może być zgodne z domyślnym limitem endpointu tokenów i burstem Supabase. Bieżące ustawienia projektu i ich wystarczalność ocenić przed prawdziwymi danymi.
