# Koncepcje Reports

Klikalne koncepcje ekranów aplikacji Reports, do przejrzenia przez użytkowników przed wdrożeniem. To statyczna strona:
HTML, CSS i jeden plik JavaScript, bez serwera, bez kont i bez zapisywania danych. Każda zmiana wprowadzona na stronie
znika po odświeżeniu.

**Wszystkie dane na planszach są przykładowe** (jednostki, osoby, numery decyzji). Strona nie łączy się z Reports ani
z SWD-PSP.

## Zawartość

| Koncepcja | Strony |
|---|---|
| Konsola SK KG PSP | `konsola-sk/index.html`: działający prototyp konsoli dyspozytorskiej (jeden plik HTML, bez generatora plansz). Kolejka z czterech źródeł, rozmowa, zawieszanie, przekazywanie, konferencja, kontakty, radio z PTT, nagrania, zespół i nadzór DOK, komunikaty, tryb nocny. Lista „Widok” na górze otwiera każdy ekran i 9 kroków scenariusza; każdy ma własny adres, np. `#krok-4-radio-do-wielu-grup` |
| Procedury | `procedury/index.html`: działający prototyp repozytorium procedur, bez generatora plansz. Lista (obowiązujące, do zapoznania, w opracowaniu, uchylone, pisma źródłowe), karta procedury (przebieg, schemat BPMN generowany z kroków, karta działań do druku, metryka, zapoznanie, historia), edytor bloków z uzgodnieniami i publikacją. Przełącznik widoku KG/KW/KP w prawym górnym rogu |
| Aplikacja mobilna PSP (awareness kit) | `psp-awareness/index.html`: działający prototyp na telefon, bez generatora plansz (gotowa aplikacja HTML/JS, działa offline po pierwszym otwarciu). Na komputerze obok telefonu panel sterowania (rola, sieć, podkład, symulacje); na telefonie otwiera go przytrzymanie przycisku (R) |
| Mapy | `mapy/index.html`: działający prototyp przestrzeni Mapy (MapLibre). Podkład monochromatyczny, klik w budynek otwiera kartę obiektu z parametrami, wyszukiwanie adresu i działki (ULDK), ortofotomapa i działki z Geoportalu, podkład z linku, współrzędne, rysowanie ze znakami taktycznymi, import GeoJSON/KML/GPX, czasy dojazdu, wydruk i offline; lista w menu „Pomysły”. Podkład z OpenFreeMap tylko na potrzeby prototypu |
| Inspekcje gotowości operacyjnej | `igo/index.html` (pulpit), dalej zestawienie, plan, kreator inspekcji JRG krok po kroku (stoper, automatyczna ocena), szkice i dokumenty, reguły oceny, baza pytań, test na telefonie, powiadomienia, e-dokumenty (upoważnienie, protokół, wystąpienie poinspekcyjne) i widok podmiotu inspekcjonowanego |
| Karta jednostki OSP i wnioski KSRG | `osp-ksrg/` (Planowanie operacyjne z kaflem „Wnioski KSRG” w „Wymaga reakcji”), `osp-ksrg/jednostki.html` (lista jednostek w powiecie), `osp-ksrg/wnioski-ksrg.html` (kolejka wniosków KP/KW/KG), `osp-ksrg/karta.html` (karta jednostki), `osp-ksrg/wnioski.html` (kreator i obieg wniosku) |
| Działania międzynarodowe | `dzialania-miedzynarodowe/index.html`: wybór poziomu (KG PSP, KW PSP Poznań, KP PSP Chodzież, członek modułu), dalej moduły GFFF, GFFFV, USAR, DSIM i HCP klikalne jak w aplikacji; poziom zmienia pasek „Widok”. Dokumenty wyjazdu (XLSX, PDF) w `dzialania-miedzynarodowe/dokumenty/`. Stary adres `grupy-miedzynarodowe/` przekierowuje |

Na górze każdej strony jest pasek koncepcji z przełącznikami:
- motyw (jasny, ciemny);
- na karcie: stan danych i stopień zagrożenia gminy;
- w Planowaniu operacyjnym, kolejce i wnioskach: widok KP, KW albo KG PSP (licznik „Wymaga reakcji”, zakres kolejki, czynności danego poziomu).

## Struktura

```text
index.html             lista koncepcji jako kafelki pogrupowane działami (generowana)
<koncepcja>/*.html     strony koncepcji (generowane)
assets/tiles/          ilustracje kafli (z Reports)
assets/dc-runtime.js   mały silnik plansz: {{ }}, sc-for, sc-if, onClick/onChange, setState
src/<koncepcja>/       plansze źródłowe (.dc.html) wyeksportowane z kanwy
tools/build.py         generator stron
tools/concepts.json    lista koncepcji, plansz i przełączników
```

## Aktualizacja koncepcji

1. Podmień plansze w `src/<koncepcja>/` na aktualne pliki `.dc.html` z kanwy.
2. Zbuduj strony (wymaga tylko Pythona 3.9+):

   ```bash
   python3 tools/build.py
   ```

3. Otwórz stronę lokalnie, np. `python3 -m http.server 8000`, i przeklikaj zmienione plansze.
4. Zatwierdź źródła i wygenerowane strony w jednym commicie.

Nową koncepcję dodaje się w `tools/concepts.json`: `id` (katalog), tytuł, opis i lista plansz (`source`, `page`,
`title`, opcjonalnie `controls`, czyli przełączniki z `data-props` planszy).

## Publikacja (GitHub Pages)

Strona działa z dowolnej ścieżki, bo wszystkie odnośniki są względne. Do publikacji wystarczy włączyć GitHub Pages
z gałęzi `main` i katalogu głównego (`/`). Plik `.nojekyll` wyłącza przetwarzanie przez Jekyll.

- Adres `https://kgpsp.github.io/<repozytorium>/` wymaga publicznego repozytorium w organizacji **KGPSP**.
- To repozytorium (`KCKR-PSP/Reports-concepts`) jest prywatne. Na planie Free GitHub Pages działa tylko dla repozytoriów
  publicznych, a strona byłaby pod adresem `kckr-psp.github.io`.

Strona ma `noindex`, więc nie powinna trafiać do wyszukiwarek. Nie chroni to jednak dostępu: każdy, kto zna adres,
może ją otworzyć.
