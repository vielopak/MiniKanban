# Brief prototypu: Lista zadań

## 1. Problem
Użytkownik miał naprawić gniazdko elektryczne, ale zapomniał o tym zadaniu. Gdy chciał podłączyć nową lampkę, gniazdko nadal było niesprawne, przez co nie mógł z niej skorzystać.

## 2. Użytkownik
Osoba, której przychodzi do głowy zadanie do wykonania później i która chce je zapisać, żeby o nim nie zapomnieć.

## 3. Wartość
Użytkownik ma zapisane zadania, dzięki czemu łatwiej o nich pamięta i widzi zarówno etap ich realizacji jak i opcjonalny termin dzięki tablicy Kanban.

## 4. Zakres
Aplikacja działa w przeglądarce internetowej na komputerze, telefonie i tablecie. Użytkownik może na każdym z tych urządzeń wyświetlać, dodawać i edytować swoje zadania.

**Ekran 1 · Lista zadań:** zadania są przedstawione na tablicy Kanban w trzech kolumnach odpowiadających statusom: „Nowe”, „Realizowane” i „Wykonane”. Każde zadanie znajduje się w kolumnie swojego aktualnego statusu, a użytkownik widzi jego temat. Użytkownik może kliknąć „Dodaj nowe zadanie” albo wybrać istniejące zadanie, aby wyświetlić jego szczegóły.

Układ tablicy dostosowuje się do wielkości ekranu. Na wąskim ekranie kolumny są wyświetlane jedna pod drugą. Nazwy statusów i zadania pozostają czytelne, a użytkownik może wybrać zadanie także za pomocą dotyku.

**Ekran 2 · Nowe zadanie:** użytkownik wypełnia wymagane pola „Temat” i „Opis” oraz może opcjonalnie podać „Termin”. W MVP może również ustawić przypomnienie zgodnie z zasadami powiadomień. Każde z pól „Temat” i „Opis” musi zawierać co najmniej jedną literę lub cyfrę. Polskie litery są traktowane tak samo jak pozostałe litery. Jeśli którekolwiek z pól nie spełnia tego warunku, zadanie nie zostaje zapisane, a użytkownik otrzymuje informację o konieczności jego uzupełnienia. Status automatycznie ustawia się na „Nowe”. Użytkownik zapisuje zadanie przyciskiem „Zapisz”. Zadanie zostaje zapisane, a użytkownik przechodzi do listy zadań. Przycisk „Anuluj” przerywa dodawanie bez zapisywania i powoduje powrót do listy istniejących zadań.

**Ekran 3 · Szczegóły zadania:** po wybraniu zadania z listy użytkownik widzi jego szczegóły bez możliwości ich zmiany. W MVP widzi także informację o ustawieniu i stanie powiadomienia, bez możliwości ustawienia lub zmiany przypomnienia na tym ekranie. Przycisk „Edytuj” otwiera formularz edycji, w którym można zmienić powiadomienie. Przycisk „Usuń” prosi o potwierdzenie usunięcia zadania. Potwierdzenie usuwa wybrane zadanie i przywraca listę zadań; anulowanie pozostawia zadanie bez zmian i przywraca jego szczegóły. Pozostały zakres informacji wyświetlanych w szczegółach zostanie doprecyzowany później.

**Ekran 4 · Edycja zadania:** formularz pokazuje zapisane dane wybranego zadania. Użytkownik może zmienić temat, opis, termin i status. W MVP może także ustawić lub zmienić przypomnienie, w tym liczbę dni przed terminem i znacznik jego aktywności, zgodnie z zasadami powiadomień. Temat i opis podlegają tym samym zasadom walidacji co przy dodawaniu. Przycisk „Zapisz” zapisuje zmiany, aktualizuje znacznik czasu ostatniej modyfikacji i przywraca listę; znacznik utworzenia pozostaje bez zmian. Jeśli status został zmieniony, zadanie pojawia się w kolumnie odpowiadającej nowemu statusowi. Przycisk „Anuluj” przywraca szczegóły zadania bez zapisywania zmian.

**Powiadomienia w MVP:** zadanie może mieć jedno powiadomienie. Na ekranie dodawania nowego zadania lub edycji zadania użytkownik może ustawić przypomnienie dla zadania z terminem, podając nieujemną liczbę całkowitą dni przed terminem (0, 1, 2, 3 itd.). Ustawienie i zmiana przypomnienia są dostępne tylko na tych ekranach. Aktywne przypomnienie pojawia się na ekranie listy zadań od dnia wyznaczonego przez termin pomniejszony o podaną liczbę dni do dnia terminu włącznie albo do dezaktywowania powiadomienia, jeśli nastąpi wcześniej. Przypomnienie zawiera temat zadania i jego termin. Jeśli warunki są spełnione, przypomnienie pojawia się przy uruchomieniu aplikacji albo w trakcie jej działania, gdy zacznie spełniać warunki, najwyżej raz dziennie na każdym urządzeniu. Wszelkie zmiany po wyświetleniu przypomnienia dotyczą przyszłych przypomnień i nie wpływają na już wyświetlone. Po usunięciu zadania jego już wyświetlone przypomnienie pozostaje widoczne na dotychczasowych zasadach, a nowe przypomnienia tego zadania nie są wyświetlane. Wyświetlone przypomnienie pozostaje widoczne do zamknięcia go przez użytkownika, odświeżenia strony lub zamknięcia aplikacji. Jeśli pozostaje widoczne po zmianie dnia, nie jest wyświetlane drugie przypomnienie dla tego samego zadania. Po zamknięciu takiego przypomnienia i ponownym uruchomieniu aplikacji w nowym dniu przypomnienie jest wyświetlane ponownie, jeśli spełnia warunki; wcześniejsza widoczność przez zmianę dnia nie jest nowym wyświetleniem. Zamknięcie przypomnienia nie dezaktywuje powiadomienia. Zero oznacza, że przypomnienie pojawia się tylko w dniu terminu. Bez terminu, po jego upływie ani dla zadania o statusie „Wykonane” nie można aktywować powiadomienia. Po upływie terminu należy najpierw zmienić go na dzisiejszy lub przyszły, aby móc aktywować powiadomienie. Znacznik aktywności jest ustawiany przez użytkownika, który może w każdej chwili dezaktywować powiadomienie. Frontend nie zmienia samodzielnie zapisanego znacznika aktywności, także po zmianie statusu na „Wykonane”, usunięciu terminu lub jego upływie. Nowe przypomnienie dla zadania wykonanego lub bez terminu nie jest wyświetlane. Po przywróceniu terminu albo zmianie statusu z „Wykonane” aktywne przypomnienie może ponownie się pojawić bez ponownej aktywacji, jeśli spełnia pozostałe warunki wyświetlania. Przy zmianie terminu zachowana zostaje liczba dni, a przedział wyświetlania przypomnienia wynika z nowego terminu. Przy uruchomieniu oraz w trakcie działania aplikacji frontend każdego urządzenia pomija przypomnienia z nieaktywnym znacznikiem; dla aktywnych dodatkowo sprawdza na podstawie lokalnej daty, czy przypomnienie mieści się w przedziale wyświetlania. Po upływie terminu nowe przypomnienie nie jest wyświetlane. Zarówno w prototypie, jak i w MVP uwzględniany jest czas lokalny; obsługa stref czasowych jest poza zakresem.

Formularze są czytelne i możliwe do obsługi myszą, klawiaturą oraz dotykiem. Na telefonie i tablecie użytkownik może wypełnić formularz, zapisać go lub anulować także przy otwartej klawiaturze ekranowej.

**Lista zadań po dodaniu:** dodane zadanie pojawia się na liście i nie znika podczas przechodzenia między ekranami. W każdej kolumnie tablicy zadania są sortowane najpierw według terminu: najwcześniejszy termin jest na górze, także jeśli już minął. Zadania bez terminu znajdują się pod zadaniami z terminem. Zadania o tym samym terminie oraz zadania bez terminu są sortowane według czasu ostatniej modyfikacji, od najnowszej na górze. Przy równych terminach i znacznikach ostatniej modyfikacji dowolna kolejność tych zadań jest poprawna.

**Dane w prototypie:** zadanie: temat, opis, opcjonalny termin, status (Nowe, Realizowane, Wykonane), znacznik czasu utworzenia i znacznik czasu ostatniej modyfikacji. Oba znaczniki zawierają datę, godzinę oraz część ułamkową sekund; w momencie utworzenia zadania są równe. Fikcyjne zadania mają te same pola. Dane prototypu są zapisywane lokalnie w przeglądarce i pozostają dostępne po odświeżeniu strony; korzystanie z prototypu nie wymaga połączenia z internetem. Prototyp pokazuje wygląd aplikacji i pozwala przejść ścieżki dodawania, edycji oraz usuwania zadania. Testy prototypu odbywają się tylko na komputerze. Dostępność na telefonie i tablecie oraz synchronizacja danych między urządzeniami należą dopiero do MVP.

**Dane w MVP:** zadania, w tym liczba dni i stan powiadomienia, są przechowywane w bazie danych, przypisane do konta użytkownika i pozostają dostępne po odświeżeniu strony oraz zamknięciu przeglądarki. Informacja o wyświetleniu przypomnienia danego dnia jest prowadzona osobno dla każdego urządzenia. Po zalogowaniu na to samo konto na komputerze, telefonie lub tablecie użytkownik widzi tę samą listę i zapisane zmiany, w tym ustawienia i stan powiadomienia. Zmiany pojawiają się automatycznie na drugim urządzeniu, bez konieczności odświeżania strony. Synchronizacja danych między urządzeniami powstanie w MVP.

**Konto i połączenie w MVP:** użytkownik loguje się na swoje konto, aby uzyskać dostęp do własnej listy zadań. Nie widzi ani nie zmienia zadań innych użytkowników. Sposób zakładania konta i logowania zostanie ustalony później. W MVP wyświetlanie i zapisywanie zadań wymaga połączenia z internetem. Przy nieudanym odczycie lub zapisie użytkownik widzi odpowiedni komunikat, a treść wpisana w formularzu pozostaje dostępna.

## 5. Co testujemy
### Testy prototypu

**Założenie o użyteczności:** Użytkownik bez podpowiedzi doda zadanie i odnajdzie je w kolumnie „Nowe”. Nie potwierdzi się, jeśli użytkownik potrzebuje podpowiedzi albo nie uda mu się dodać lub odnaleźć zadania. Poprawność kolejności zadań jest sprawdzana osobno jako działanie prototypu.

**Założenie o użyteczności edycji:** Użytkownik bez podpowiedzi wybierze istniejące zadanie, otworzy edycję przyciskiem „Edytuj” na ekranie szczegółów, zmieni jego dane, zapisze je i zobaczy aktualny temat oraz status na liście. Założenie nie potwierdzi się, jeśli użytkownik potrzebuje podpowiedzi, nie uda mu się zapisać zmian albo lista nie pokaże aktualnego tematu i statusu.

**Dodatkowe scenariusze:**
- Użytkownik może dodać zadanie z terminem lub bez niego; podany termin zostaje zapisany.
- W każdej kolumnie zadanie z wcześniejszym terminem znajduje się nad zadaniem z późniejszym terminem, a zadania bez terminu znajdują się pod wszystkimi zadaniami z terminem.
- Wśród zadań z tym samym terminem oraz wśród zadań bez terminu zadanie ostatnio zmodyfikowane znajduje się wyżej; przy równych znacznikach ostatniej modyfikacji dowolna kolejność jest poprawna.
- Zadanie z terminem przeszłym znajduje się przed zadaniem z późniejszym terminem, również przed zadaniem z terminem przyszłym.
- Próba zapisania zadania, którego temat lub opis nie zawiera żadnej litery ani cyfry, nie powoduje jego zapisania, a użytkownik otrzymuje informację o konieczności uzupełnienia pola. Pola zawierające polskie litery, np. „ą” lub „ż”, spełniają ten warunek.
- Przycisk „Anuluj” przywraca listę istniejących zadań bez zapisywania nowego zadania.
- Nowe zadanie ma równe znaczniki czasu utworzenia i ostatniej modyfikacji, a zapisane zadania pozostają dostępne po odświeżeniu strony.
- Wybranie zadania z listy otwiera jego szczegóły bez możliwości edycji; przycisk „Edytuj” na tym ekranie otwiera formularz edycji.
- Użytkownik wybiera „Usuń” na ekranie szczegółów i potwierdza usunięcie; wraca do listy, na której zadanie nie jest już widoczne, także po odświeżeniu strony. Anulowanie potwierdzenia pozostawia zadanie bez zmian i przywraca jego szczegóły.
- Użytkownik wybiera istniejące zadanie, zmienia jego dane i zapisuje je; lista pokazuje aktualny temat i status, zadanie zajmuje miejsce wynikające z terminu i czasu ostatniej modyfikacji zgodnie z zasadą sortowania, a zmiany pozostają dostępne po odświeżeniu. Znacznik utworzenia pozostaje bez zmian, a znacznik modyfikacji zostaje zaktualizowany.
- W edycji temat i opis muszą zawierać co najmniej jedną literę (w tym polską) lub cyfrę. Jeśli pole nie spełnia tego warunku, wyświetlany jest błąd, a zmiany nie są zapisywane. Anulowanie edycji przywraca szczegóły zadania i pozostawia zapisane dane bez zmian.

### Testy MVP

- Użytkownik ustawia powiadomienie przy dodawaniu nowego zadania z terminem lub na ekranie edycji, podając nieujemną liczbę całkowitą dni przed terminem; 0 oznacza dzień terminu. W edycji użytkownik może zmienić liczbę dni i znacznik aktywności przypomnienia. Ustawienie i stan powiadomienia są widoczne w szczegółach bez możliwości ustawienia ani zmiany przypomnienia na tym ekranie. Zapisanie zadania zapisuje również ustawienie przypomnienia, a anulowanie nie zapisuje zmian.
- Użytkownik nie może aktywować powiadomienia bez terminu ani po jego upływie; po upływie terminu może je aktywować dopiero po zmianie terminu na dzisiejszy lub przyszły. Może dezaktywować je w dowolnej chwili.
- Po zmianie terminu liczba dni pozostaje bez zmian, a przedział wyświetlania wynika z nowego terminu. Po usunięciu terminu lub jego upływie nowe przypomnienie nie jest wyświetlane, a ustawienie i znacznik aktywności pozostają bez zmian.
- Po zmianie statusu zadania na „Wykonane” nowe przypomnienie nie jest wyświetlane, a znacznik aktywności pozostaje bez zmian. Nie można aktywować nieaktywnego powiadomienia dla wykonanego zadania.
- Po przywróceniu terminu albo zmianie statusu z „Wykonane” aktywne przypomnienie może się ponownie pojawić bez ponownej aktywacji, jeśli spełnia pozostałe warunki wyświetlania.
- Zadanie może mieć jedno powiadomienie. Przy uruchomieniu aplikacji lub w trakcie jej działania aktywne przypomnienie spełniające warunki pojawia się na ekranie listy zadań i zawiera temat zadania oraz termin. Nowe przypomnienie pojawia się od dnia terminu pomniejszonego o liczbę dni przed terminem do dnia terminu włącznie; przed tym okresem, po nim oraz po dezaktywacji nie jest wyświetlane. Dla 0 dni pojawia się w dniu terminu.
- Każde urządzenie wyświetla przypomnienie spełniające warunki najwyżej raz danego dnia według swojej lokalnej daty. Wyświetlenie na jednym urządzeniu nie wyczerpuje limitu na innym. Wyświetlone przypomnienie pozostaje widoczne mimo późniejszych zmian aż do zamknięcia go przez użytkownika, odświeżenia strony lub zamknięcia aplikacji. Zamknięcie nie dezaktywuje powiadomienia. Po odświeżeniu strony lub ponownym uruchomieniu aplikacji tego samego dnia przypomnienie nie jest wyświetlane ponownie na tym urządzeniu. Następnego dnia pojawia się ponownie, jeśli nadal spełnia warunki; jeśli poprzednie przypomnienie pozostaje widoczne, drugie nie jest wyświetlane. Po zamknięciu przypomnienia widocznego przez zmianę dnia i ponownym uruchomieniu aplikacji w nowym dniu przypomnienie spełniające warunki pojawia się ponownie.
- Po usunięciu zadania jego wcześniej wyświetlone przypomnienie pozostaje widoczne do zamknięcia przez użytkownika, odświeżenia strony lub zamknięcia aplikacji; nowe przypomnienia tego zadania nie są wyświetlane.
- Frontend każdego urządzenia przy uruchomieniu i w trakcie działania pomija nieaktywne przypomnienia, a dla aktywnych ocenia lokalną datę. Frontend nie zmienia samodzielnie znacznika aktywności; po upływie terminu nowe przypomnienie nie jest wyświetlane, również jeśli wcześniej go nie wyświetlono.
- W MVP użytkownik dodaje i edytuje zadanie na komputerze, telefonie i tablecie. Na każdym urządzeniu może odczytać tablicę i obsłużyć formularz.
- W MVP użytkownik dodaje zadanie na telefonie, a następnie loguje się na to samo konto na komputerze i odnajduje zadanie. Zmienia jego status na komputerze i widzi zmianę na telefonie automatycznie, bez odświeżania strony.
- W MVP zadanie usunięte na jednym urządzeniu znika automatycznie z listy na drugim, bez odświeżania. Przy nieudanym usunięciu użytkownik widzi komunikat, a zadanie pozostaje dostępne.
- W MVP przy nieudanym odczycie lub zapisie pojawia się odpowiedni komunikat, a treść wpisana w formularzu pozostaje dostępna.
- W MVP użytkownik zalogowany na inne konto nie widzi ani nie zmienia zadania pierwszego użytkownika.

**Założenie o technologii:** prototyp pokazuje na komputerze wygląd aplikacji i ścieżki dodania, edycji oraz usunięcia zadania. Rozwiązanie w MVP umożliwi zalogowanemu użytkownikowi bezpieczny dostęp do tej samej listy zadań z różnych urządzeń.




