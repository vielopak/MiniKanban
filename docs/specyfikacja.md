# Specyfikacja MVP: MiniKanban
Wersja 15 · 25.11.2026 · Źródła: docs/brief.md, prototyp/index.html, docs/plan-testu.md, docs/wnioski-z-testow.md, DESIGN.md i decyzje właściciela w rozmowie.

## 1. Cel i użytkownicy
MiniKanban pomaga osobie zapisać zadania, o których chce pamiętać, i zobaczyć ich postęp. Użytkownik korzysta z własnego konta na telefonie, tablecie i komputerze. Może ustawić termin, przypomnienie oraz usunąć własne zadanie.

## 2. Co pokazały testy
Dwie osoby, ich przynależność do grupy docelowej nieznana; wyników scenariuszy nie zapisano. Nie można potwierdzić samodzielnego dodawania i edycji.

| ID | Obserwacja | Interpretacja | Decyzja | Gdzie |
|---|---|---|---|---|
| W1 | 1 z 2 zasugerowała większy tekst terminu | pojedyncza opinia | bez zmian, decyzja właściciela | E1 |
| W2 | 1 z 2 zapytała o walidację terminu i anulowania | potrzeba nie została doprecyzowana | bez zmian; sprawdzić w kolejnych testach | E2 |

## 3. Zakres MVP
**Czas:** do 26.11.2026. **Główna ścieżka:** logowanie e-mailem i hasłem na koncie założonym przez właściciela → dodanie zadania na telefonie → przegląd i edycja na komputerze → usunięcie zadania albo przypomnienie w aplikacji.

**W MVP:** właściciel zakłada konta ręcznie przez panel Supabase; użytkownik loguje się e-mailem i hasłem, bez samodzielnej rejestracji; prywatne zadania, tablica trzech etapów, dodawanie, edycja i usuwanie, termin, przypomnienia w aplikacji oraz automatyczna aktualizacja między urządzeniami bez odświeżenia; telefon, tablet i komputer. Termin i przypomnienie są opcjonalne dla zadania. MVP służy wyłącznie do pracy na fikcyjnych danych i kontach testowych, dopóki bramka prawdziwych danych pozostaje zamknięta.

**Później:** usuwanie konta i danych (F07), samodzielne odzyskiwanie hasła, praca offline i dostosowanie etapów. Współdzielenie, funkcje zespołowe i integracje poza zakresem. Termin do jutra nie pozwala rzetelnie zbudować i sprawdzić całego zakresu F00–F06 (R1); przeniesienie funkcji do „Później” wymaga decyzji właściciela.

## 4. Role i uprawnienia
| Rola | Widzi i tworzy | Zmienia | Usuwa |
|---|---|---|---|
| Użytkownik | wyłącznie własne zadania i przypomnienia | własne dane zadania | wyłącznie własne pojedyncze zadanie; konto i dane konta poza MVP |
| Niezalogowany | ekran konta, bez danych zadań | nic | nic |

## 5. Ekrany i ścieżki
| ID | Ekran | Pochodzenie | Funkcje |
|---|---|---|---|
| E1 | Twoje zadania i przypomnienia | prototyp, rozszerzony | F02, F06 |
| E2 | Nowe zadanie | prototyp, rozszerzony | F03, F06 |
| E3 | Szczegóły zadania | nowy względem testowanego prototypu | F02, F04 |
| E4 | Edytuj zadanie | prototyp, rozszerzony | F04, F06 |
| E5 | Logowanie | nowy; konto zakłada właściciel w panelu Supabase | F01 |
| E6 | Ustawienia i usunięcie konta | nowy, poza MVP | F07 |

E5 zawiera pola e-mail i hasło oraz przycisk „Zaloguj”. Nie udostępnia samodzielnej rejestracji. Konto zakłada właściciel w panelu Supabase; hasło ma co najmniej 6 znaków, bez innych projektowych wymagań co do znaków (DEC-17). W pracy z agentem właściciel używa wyłącznie fikcyjnych kont i nie udostępnia haseł. Błędne dane lub niedostępna usługa powodują komunikat bez ujawnienia, czy konto istnieje. E5 → E1 → E2 → zapis i E1 → E3 → E4 albo „Usuń”. Anulowanie dodawania wraca do E1, a edycji albo usuwania do E3 bez zapisu. Komunikat powodzenia pojawia się dopiero po potwierdzonym zapisie.

E6 i ścieżka usunięcia konta opisane w F07 są poza MVP (DEC-11).

Jeśli zadanie zmieniono po otwarciu formularza edycji na innym urządzeniu, późniejszy zapis starej wersji jest odrzucany. Formularz zachowuje wpisy, użytkownik widzi informację o konflikcie i może ponownie odczytać aktualną wersję (DEC-12). Gdy lokalna pamięć wyświetleń przypomnień jest niedostępna, użytkownik widzi błąd, a nowe przypomnienia nie są wyświetlane do przywrócenia pamięci (DEC-13).

## 6. Model danych
Każde zadanie należy do jednego konta. Dane widzi wyłącznie właściciel; tekst swobodny może zawierać dane osobowe. Przykłady są fikcyjne.

| Encja i pole | Znaczenie / typ | Wymagane | Przykład | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|
| Konto: identyfikator | odwołanie | tak | konto A | osobowe | usługa | właściciel / usługa |
| Konto: e-mail | tekst do logowania | tak | fikcyjny adres testowy | osobowe | właściciel w panelu Supabase | właściciel konta / usługa |
| Konto: hasło | tajny ciąg obsługiwany przez usługę Auth | tak | nie zamieszczać przykładu | tajne | właściciel w panelu Supabase | tylko usługa Auth przy weryfikacji; aplikacja nie przechowuje hasła |
| Zadanie: właściciel | odwołanie do konta | tak | konto A | osobowe | aplikacja z sesji | właściciel |
| Zadanie: temat, opis | tekst zawierający literę lub cyfrę | tak | „Naprawić lampę”, „Sprawdzić żarówkę” | możliwe osobowe | użytkownik | właściciel |
| Zadanie: termin | data kalendarzowa | nie | 10.12.2026 | możliwe osobowe | użytkownik | właściciel |
| Zadanie: status | Nowe, Realizowane, Wykonane | tak | Nowe | zwykłe | aplikacja domyślnie Nowe, potem użytkownik | właściciel |
| Zadanie: utworzenie, modyfikacja | data i czas z częścią ułamkową sekund | tak | 2026-11-22T10:00:00.123Z | zwykłe | aplikacja | właściciel |
| Przypomnienie: dni, aktywność | nieujemna liczba całkowita; tak/nie | opcjonalne | 1; tak | możliwe osobowe | użytkownik | właściciel |
| Wyświetlenie | zadanie i lokalna data urządzenia | po wyświetleniu | data testowa | możliwe osobowe | aplikacja | właściciel na danym urządzeniu |

Konto ma wiele zadań; zadanie ma najwyżej jedno ustawienie przypomnienia. Identyczne zadania są dozwolone. Użytkownik może usunąć własne zadanie; jego przypomnienie nie jest potem wyświetlane ponownie. Usuwanie konta i jego danych jest poza MVP (DEC-11); przed prawdziwymi danymi jego skuteczność musi zostać wdrożona i sprawdzona.

## 7. Ochrona danych i bezpieczeństwo
**P1:** e-mail służy logowaniu, hasło obsługuje Supabase Auth, treść zadania i termin służą jego obsłudze, a ustawienia przypomnienia wyświetleniu przypomnienia. Dostęp ma wyłącznie właściciel; w MVP używane są wyłącznie fikcyjne dane i konta testowe. Usuwanie konta i retencję u dostawców trzeba rozwiązać przed użyciem prawdziwych danych. Treść może zawierać wrażliwe dane: nie zachęcać do ich wpisywania; w razie takiego zastosowania ponownie ocenić P2.

Supabase jako usługa bazy danych i uwierzytelniania oraz przyszły hosting mogą przetwarzać dane; region oraz aktualne warunki usług są do sprawdzenia w Fazie A. AI w aplikacji nie występuje.

- **N1:** konto A nie odczytuje i nie zmienia danych konta B, także poza interfejsem — test dwóch kont.
- **N2:** potwierdzenie powodzenia tylko po udanym zapisie — test błędów operacji.
- **N3:** aplikacja nie zmienia samodzielnie znacznika aktywności przypomnienia — test zmian terminu i statusu.
- **N4:** agent używa wyłącznie fikcyjnych danych i kont testowych — kontrola środowiska i repozytorium.

**Zasady:** środowiska testowe i produkcyjne rozdzielone; agent nie ma dostępu do produkcji, prawdziwych danych ani sekretów. Nie czytać ani nie zapisywać plików .env; właściciel konfiguruje wartości poza repozytorium. Kontrola dostępu i walidacja na serwerze lub w bazie, domyślnie brak dostępu; tożsamość pochodzi z sesji. Żadnych uprzywilejowanych kluczy w przeglądarce, logach ani repozytorium. Nie logować treści zadań, danych kont i haseł. Testować dwa fikcyjne konta i wywołania poza UI. W razie incydentu poinformować właściciela bez ujawniania danych. Dostęp do urządzenia zalogowanego użytkownika nie jest przez te zasady wyeliminowany.

**Lista weryfikacji:** kryteria karty, N1–N4, błędy i zachowanie danych formularza, walidacja poza UI, dostępność, brak danych osobowych i sekretów w logach i repozytorium.

**Bramka prawdziwych danych — zamknięta:** przed prawdziwymi danymi sprawdzić rozdzielenie środowisk, region i warunki usług, testy dwóch kont, komunikację o przetwarzaniu oraz skuteczność usuwania konta i jego danych (F07), również po częściowym błędzie; zapisać wynik i datę w README. Właściciel rozstrzyga potrzebę konsultacji prawnej.

## 8. Założenia techniczne
Aplikacja webowa z bazą danych i Supabase Auth dla kont zakładanych przez właściciela. Interfejs po polsku. Komputer, tablet i telefon; dostęp do danych wymaga internetu. Nie wybierano bibliotek ani szczegółów wdrożenia w tej specyfikacji.

**Decyzje Fazy A:** zweryfikować aktualną dokumentację Supabase Auth i bazy, region, limity, ceny oraz przetwarzanie danych. Następnie zaplanować autoryzowaną synchronizację, wdrażanie zmian struktury danych, pamięć wyświetleń przypomnień, błędy synchronizacji i testowanie lokalnej daty.

## 9. Wymagania ogólne
Wygląd zgodny z DESIGN.md; tekst min. 16 px, cele dotykowe min. 44 × 44 px, kontrast WCAG AA do sprawdzenia, widoczny fokus i obsługa klawiaturą. Na wąskim ekranie kolumny jedna pod drugą. DESIGN.md zawiera przykłady pogody; dostosowanie nazw i brakujących stanów do MiniKanban zaproponować właścicielowi, bez zmiany pliku w tej fazie. Przy błędzie odczytu pokazać komunikat; przy błędzie zapisu zachować wpisy i umożliwić ręczną ponowną próbę (A1). Potwierdzenie po zapisie. Strefy czasowe poza zakresem; lokalna data urządzenia dla przypomnień.

## 10. Funkcje
| ID | Funkcja | Priorytet | Złożoność → poziom | Zależy od | Karta |
|---|---|---|---|---|---|
| F00 | Fundament | MVP-1 | wysoka → Wysoki: dostęp i środowisko | — | funkcje/F00-fundament.md |
| F01 | Konto | MVP-1 | wysoka → Wysoki: usługa logowania | F00 | funkcje/F01-konto.md |
| F02 | Tablica i szczegóły | MVP-1 | średnia → Średni: odczyt własnych zadań | F01 | funkcje/F02-tablica.md |
| F03 | Dodawanie | MVP-1 | wysoka → Wysoki: pierwszy zapis treści | F02 | funkcje/F03-dodawanie.md |
| F04 | Edycja i usuwanie zadania | MVP-1 | wysoka → Wysoki: wiele przypadków zapisu i usunięcie danych | F03 | funkcje/F04-edycja.md |
| F05 | Synchronizacja | MVP-1 | wysoka → Wysoki: dostęp i synchronizacja | F04 | funkcje/F05-synchronizacja.md |
| F06 | Przypomnienia | MVP-1 | wysoka → Wysoki: przypadki dat i urządzeń | F05 | funkcje/F06-przypomnienia.md |
| F07 | Usuwanie konta i danych | Później | wysoka → Wysoki: trwałe usuwanie danych i dostępu | F01, F06 | funkcje/F07-usuwanie-konta.md |

## 11. Decyzje i założenia
- DEC-1 · 25.11.2026: sposób zakładania konta i logowania pozostaje otwarty (Q1); zmienia wcześniejsze decyzje o e-mailu, haśle i potwierdzeniu adresu — decyzja właściciela.
- DEC-2 · 25.11.2026: usuwanie własnego pojedynczego zadania pozostaje w MVP zgodnie z briefem; zmienia wcześniejszą decyzję o ukrywaniu i przywracaniu — decyzja właściciela.
- DEC-3 · 25.11.2026: zasady przypomnień z briefu obowiązują w aplikacji; po usunięciu zadania nowe przypomnienia nie powstają — decyzja właściciela.
- DEC-4 · 25.11.2026: czas na pierwszą wersję upływa jutro — decyzja właściciela.
- DEC-5 · 25.11.2026: styl glassmorphism z DESIGN.md obowiązuje MiniKanban mimo przykładów pogodowych — decyzja właściciela.
- DEC-12 · 24.11.2026: przy konflikcie równoczesnej edycji odrzucić zapis nieaktualnej wersji, zachować formularz i umożliwić ponowny odczyt — wcześniejsza decyzja właściciela zachowana.
- DEC-13 · 24.11.2026: przy niedostępnej lokalnej pamięci wyświetleń pokazać błąd i wstrzymać nowe przypomnienia do jej przywrócenia — wcześniejsza decyzja właściciela zachowana.
- DEC-11 · 24.11.2026: usuwanie konta i danych poza zakresem MVP — decyzja właściciela, zmienia DEC-10. Bramka prawdziwych danych pozostaje zamknięta do wdrożenia i sprawdzenia F07 oraz pozostałych warunków.
- DEC-16 · 25.11.2026: właściciel ręcznie zakłada konta w panelu Supabase, a użytkownicy logują się e-mailem i hasłem; rozstrzyga Q1 i zastępuje samodzielną rejestrację z wcześniejszego planu — decyzja właściciela.
- DEC-17 · 25.11.2026: hasło ma minimum 6 znaków; wcześniejsze progi 12/64 i wymagania dotyczące rodzajów znaków nie obowiązują — decyzja właściciela.
- A1: błędy zachowują wpisy; bez automatycznego ponowienia i przedwczesnego sukcesu — zaakceptowane 25.11.2026.
- A2: zadanie ma najwyżej jedno przypomnienie; stan wyświetlenia jest lokalny dla urządzenia — zaakceptowane 25.11.2026.
- A3: po usunięciu zadania już widoczne przypomnienie może pozostać do jego zamknięcia, odświeżenia strony lub zamknięcia aplikacji; nowe nie pojawia się — zaakceptowane 25.11.2026.

## 12. Pytania otwarte i ryzyka
- Q1 (rozstrzygnięte przez DEC-16): konto zakłada właściciel w panelu Supabase; użytkownik loguje się e-mailem i hasłem. Nie blokuje F01 ani E5.
- Q2 (rozstrzygnięte przez DEC-17): minimum 6 znaków, bez pozostałych wcześniejszych reguł hasła.
- R4: Hasło z 6 znakami jest krótsze niż rekomendowane przez Supabase minimum 8; przed użyciem prawdziwych danych ponownie ocenić politykę haseł wraz z bramką z sekcji 7.
- R1: Termin do 26.11.2026 nie wystarcza na pełną, bezpieczną realizację oraz weryfikację F00–F06; właściciel decyduje o ograniczeniu zakresu albo zmianie terminu.
- R2: Wyniki scenariuszy testowych nieznane; przeprowadzić kolejne testy z ludźmi.
- R3: F07 jest poza MVP, więc bez jego późniejszego wdrożenia i sprawdzenia bramka prawdziwych danych pozostaje zamknięta; MVP używa tylko fikcyjnych danych.

## 13. Jak budować z tą specyfikacją
**Właściciel:** przed Fazą A może zdecydować o Trail-code; przed F00 przygotowuje środowisko deweloperskie Supabase z uwzględnieniem planu i sam umieszcza sekrety poza repozytorium; przed pierwszym wysłaniem kodu sprawdza prywatność repozytorium; przed prawdziwymi danymi przechodzi bramkę w sekcji 7 po sprawdzeniu F07.

Faza A: przegląd PASS/WARNING/FAIL, aktualna dokumentacja usług i plan techniczny. Faza B: jedna karta w jednej sesji, testy, aktualizacja planu i README. Faza C: niezależna weryfikacja kart i całego MVP, raport i dowody; nie poprawia kodu. Bez Trail-code wnioski zapisywać w planie.

**Faza A · Najwyższy**
```text
Przeczytaj AGENTS.md, docs/specyfikacja.md i karty docs/funkcje/. Oceń specyfikację PASS/WARNING/FAIL, sprawdź aktualne warunki usług i opracuj docs/plan.md: decyzje, kolejność, kroki i testy kart, ryzyka, statusy, Później, Następny krok i Wnioski. Nie pisz kodu; zgłoś niejasności.
```
**Faza B · poziom z karty**
```text
Zbuduj F03 według docs/funkcje/F03-dodawanie.md i części F03 w docs/plan.md. Przestrzegaj AGENTS.md. Zacznij od planu 3–5 punktów.
```
**Faza C · Najwyższy**
```text
Zweryfikuj F03: przeczytaj AGENTS.md, docs/funkcje/F03-dodawanie.md, sekcję 7 specyfikacji, zmiany i dotyczące ich wnioski. Nie poprawiaj kodu. Zapisz dowody i PASS/WARNING/FAIL w docs/weryfikacja/F03.md.
```

| Element repozytorium | Kiedy | Warunek |
|---|---|---|
| Brief, prototyp, testy i DESIGN.md | wejście | fikcyjne dane; obserwacje oddzielone od interpretacji |
| Specyfikacja, karty, zasady i README | specyfikacja | spójne, bez sekretów |
| docs/plan.md | Faza A | plan, ryzyka, statusy i wnioski |
| Kod, testy i konfiguracja przykładowa | Faza B | testy jednym poleceniem, bez sekretów |
| Raporty docs/weryfikacja/ | Faza C | dowody i werdykty, bramka danych |
| Testy aplikacji z ludźmi | po budowie | zapis obserwacji i decyzji |
