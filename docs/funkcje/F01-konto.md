# F01 · Konto
**Status:** zrobione — właściciel potwierdził scenariusze logowania, sesji i test Auth/RLS na dwóch rzeczywistych sesjach · **Priorytet:** MVP-1 · **Złożoność:** wysoka → Wysoki — reguły dostępu do danych i usługa uwierzytelniania.
**Zależy od:** F00 · **Źródło:** brief, DEC-16.
**Polityka hasła:** minimum 6 znaków (DEC-17); wcześniejsze progi 12/64 nie obowiązują.

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcje 4–8 i 11–12 · odpowiednia część docs/plan.md · DESIGN.md przed pracą nad interfejsem.

## Cel i dane
Właściciel zakłada fikcyjne konta testowe w panelu Supabase. W aplikacji użytkownik wpisuje e-mail i hasło, aby uzyskać dostęp wyłącznie do własnej tablicy. Aplikacja nie ma formularza rejestracji ani uprzywilejowanego klucza. E-mail służy logowaniu; hasło sprawdza Supabase Auth, a aplikacja go nie przechowuje.

## Kryteria akceptacji
- F01-KA1 [test, ręcznie]: Gdy właściciel założy konta A i B w panelu Supabase, A zaloguje się poprawnym e-mailem i hasłem, to zobaczy własną tablicę; w E5 nie ma rejestracji.
- F01-KA2 [test, ręcznie]: Gdy użytkownik poda błędny e-mail lub hasło, to pozostaje na E5 i widzi komunikat bez informacji, czy konto istnieje; hasło nie trafia do logów.
- F01-KA3 [test]: Gdy niezalogowany spróbuje odczytać lub zmienić zadanie, także poza interfejsem, to usługa odrzuca operację.
- F01-KA4 [test]: Gdy konto B spróbuje odczytać lub zmienić zadanie A, także poza interfejsem, to usługa odrzuca operację.
- F01-KA5 [test, ręcznie]: Gdy zalogowany wyloguje się, to traci dostęp do tablicy i nie widzi danych po powrocie do E1 bez ponownego logowania.
- F01-KA6 [test, ręcznie]: Gdy usługa logowania jest niedostępna, to E5 pokazuje błąd i pozwala ręcznie ponowić próbę; aplikacja nie potwierdza logowania ani nie uruchamia go ponownie sama.
- F01-KA7 [test, ręcznie]: Ustawienie minimum 6 znaków jest egzekwowane przez Auth. Osobna próba utworzenia konta z hasłem 5-znakowym nie jest wymagana, jeśli panel/Auth uniemożliwia zapis takiego hasła; próba samodzielnego założenia konta poza interfejsem nadal musi potwierdzić, że konta nie utworzono.

## Przypadki brzegowe i błędy
Konta zakłada wyłącznie właściciel w panelu; wyłączyć samodzielne zakładanie kont także na poziomie konfiguracji usługi. Minimalna długość 6 znaków musi być egzekwowana przez usługę Auth, a nie tylko opis w interfejsie. Przy błędzie hasło może pozostać w formularzu do ręcznej ponownej próby, lecz nie trafia do logów ani trwałej pamięci aplikacji. Właściciel konfiguruje testowe hasła bez ujawniania ich agentowi. Samodzielne odzyskiwanie hasła i wysyłka zaproszeń przez aplikację są poza tą kartą.

## Ochrona danych
P1; wyłącznie fikcyjne konta A i B. Tożsamość wynika z sesji, nie z pola formularza. Nie logować danych kont, sekretów ani treści zadań. Sprawdzić N1–N4.

## Jak sprawdzić ręcznie
Na dwóch fikcyjnych kontach założonych w panelu sprawdź poprawne i błędne logowanie, wylogowanie, błąd usługi oraz dostęp poza interfejsem.

## Wyniki przekazane przez właściciela

- Auth nie pozwala skonfigurować konta z hasłem krótszym niż 6 znaków; test granicy 5/6 w panelu jest zbędny. Przy logowaniu błędnym hasłem pojawił się komunikat błędu. Pozostałe scenariusze F01 należy śledzić oddzielnie.
- Właściciel potwierdził poprawne logowanie na koncie testowym A: aplikacja pokazała widok prywatnej tablicy z przyciskiem „Wyloguj”. Potwierdził też, że wylogowanie przenosi do ekranu logowania.
- Po wylogowaniu i ponownym uruchomieniu aplikacji właściciel ponownie zobaczył ekran logowania; potwierdza to brak przywrócenia wylogowanej sesji.
- Właściciel zasymulował niedostępność usługi logowania: aplikacja pokazała ogólny komunikat błędu, a formularz pozostał wypełniony.
- Właściciel zgłosił odmowę samodzielnej rejestracji: pojawił się ogólny komunikat błędu, a formularz pozostał wypełniony.
- Przy próbie logowania z błędnym hasłem właściciel sprawdził konsolę przeglądarki i terminal Vite: hasło nie pojawiło się w logach; widoczny był jedynie błąd żądania Auth HTTP 400 i stos wywołań.
- Właściciel zgłosił powodzenie `npm run test:rls`: test odmowy dostępu niezalogowanego, wyłączonej rejestracji i izolacji kont A/B zakończył się sukcesem, a fikcyjne rekordy i konta utworzone na potrzeby testu zostały usunięte.
- Właściciel potwierdził, że nie skonfigurowano osobnego limitu nieudanych prób logowania na konto. Supabase Auth ma własne limity żądań oparte na IP; ich bieżące wartości w projekcie nie były sprawdzane ani zmieniane. Przed użyciem prawdziwych danych ocenić, czy limity dostawcy są wystarczające.
- Właściciel wykonał 30, a następnie 150 prób z błędnym hasłem. Druga seria trwała 5 minut i pochodziła z jednego IP; potem poprawne hasło nadal pozwoliło się zalogować. Nie ma blokady per konto. Supabase dokumentuje dla endpointu tokenów, obejmującego logowanie hasłem, domyślny limit 150 żądań na 5 minut i burst do 30; obserwacja może być z nim zgodna. Bieżących ustawień projektu nie sprawdzono.
