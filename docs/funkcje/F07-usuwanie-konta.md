# F07 · Usuwanie konta i danych
**Status:** poza MVP (Później) · **Priorytet:** Później · **Złożoność:** wysoka → Wysoki — trwałe usuwanie danych, uwierzytelnianie, sesje i częściowe błędy.
**Zależy od:** F01, F06 · **Źródło:** DEC-10 zmieniona przez DEC-11; docs/specyfikacja.md sekcje 5–7 i 11.

Poniższy opis zachowano na później; nie jest zadaniem do budowy MVP. Przed użyciem prawdziwych danych F07 musi zostać wdrożona i sprawdzona wraz z pozostałymi warunkami bramki.

## Do przeczytania
AGENTS.md · docs/specyfikacja.md sekcje 4–8, 11–12 · DESIGN.md: formularze i komunikaty · odpowiednia część docs/plan.md.

## Cel i zachowanie
Zalogowany użytkownik na ekranie ustawień E6 wybiera „Usuń konto”. Aplikacja ostrzega o trwałym usunięciu konta, wszystkich zadań oraz ustawień przypomnień i pozwala anulować. Użytkownik ponownie potwierdza tożsamość hasłem. Po pełnym powodzeniu aplikacja kończy sesję i pokazuje potwierdzenie.

## Dane i dostęp
Operacja dotyczy wyłącznie konta wynikającego z uwierzytelnionej sesji, jego zadań, ustawień przypomnień i danych wyświetleń dostępnych aplikacji. Dane konta i zadania są usuwane trwale ze środowiska aplikacji; operacja nie jest usunięciem pojedynczego zadania. Usuwanie i sprawdzenie uprawnień odbywają się po stronie serwera lub bazy. Uprzywilejowane poświadczenia nie trafiają do przeglądarki. Retencję dostawców należy sprawdzić w Fazie A.

## Kryteria akceptacji
- F07-KA1 [test, ręcznie]: Po wybraniu „Usuń konto” widać ostrzeżenie i możliwość anulowania; anulowanie nie usuwa ani nie zmienia danych.
- F07-KA2 [test, ręcznie]: Błędne hasło nie uruchamia usunięcia, pojawia się komunikat i konto wraz z zadaniami pozostaje dostępne.
- F07-KA3 [test, ręcznie]: Po poprawnym ponownym potwierdzeniu tożsamości i pełnym powodzeniu konto A, jego zadania oraz ustawienia przypomnień nie są dostępne w aplikacji; sesja się kończy i użytkownik widzi potwierdzenie.
- F07-KA4 [test]: Konto B i jego dane nie zmieniają się po usunięciu konta A; konto B i niezalogowany nie mogą usunąć konta A także poza interfejsem.
- F07-KA5 [test]: Po usunięciu A jego wcześniejszy token nie pozwala odczytać, utworzyć ani zmienić danych, także poza interfejsem; ponowne zalogowanie usuniętym kontem nie jest możliwe.
- F07-KA6 [test, ręcznie]: Przy błędzie lub częściowym niepowodzeniu nie ma potwierdzenia pełnego usunięcia; użytkownik otrzymuje komunikat, a operację da się bezpiecznie dokończyć i sprawdzić bez naruszenia danych innych kont.
- F07-KA7 [test]: Powtórzenie lub równoczesne wywołanie operacji nie powoduje niezamierzonych zmian ani fałszywego potwierdzenia; potwierdzenie pojawia się wyłącznie po rzeczywistym zakończeniu.

## Przypadki brzegowe i błędy
Plan Fazy A określi kolejność operacji, obsługę częściowego błędu i bezpieczne dokończenie, w tym sytuację, gdy sesja nie jest już dostępna; nie wolno opierać odzyskania wyłącznie na usuniętym koncie. Administrator lub właściciel może otrzymać sygnał techniczny bez treści danych ani haseł. Nie ponawiać niejawnie operacji użytkownika; bezpieczne dokończenie po błędzie wymaga opisanej w planie procedury. Wydany wcześniej token może być ważny do wygaśnięcia: ograniczenia muszą obejmować także dostęp poza UI.

## Ochrona danych
P1; testy wyłącznie na fikcyjnych kontach A i B oraz atrapach usług. Nie logować haseł, treści zadań ani danych kont. Sprawdzić N1–N4 i usunięcie danych na testowym środowisku, również po częściowym błędzie. Weryfikacja ręcznych kopii zapasowych pozostaje poza zakresem.

## Poza zakresem
Odzyskiwanie dostępu, usuwanie kont innych osób przez użytkownika i weryfikacja ręcznych kopii zapasowych.

## Jak sprawdzić ręcznie
Na fikcyjnych kontach A i B utwórz zadania; sprawdź anulowanie i nieudane potwierdzenie tożsamości, następnie usuń A. Zweryfikuj potwierdzenie, brak dostępu A i zachowanie konta B. Scenariusze błędów i sprawdzenie poza UI wykonaj zgodnie z planem Fazy A.
