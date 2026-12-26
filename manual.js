// Ściąga z polskiej instrukcji obsługi Laguny III (wydanie 1041-3), dane dla wersji kombi. `p` = strona instrukcji.
// kind: list = [nazwa, wartość, uwaga?, scena auta?], steps = kroki, note = akapit, warn = ostrzeżenie
export const MANUAL = [
  { id: 'bulbs', name: 'Żarówki', sub: 'Typy i dostęp do lamp', scene: 'front', p: '5.15–5.26', parts: [
    { h: 'Przód', list: [['Mijania i drogowe, halogen', 'H7 55 W', 'O obniżonej emisji UV', 'beam'], ['Mijania, ksenon', 'D1S', 'Wysokie napięcie, tylko warsztat', 'beam'], ['Kierunkowskaz', 'Serwis', 'Instrukcja nie podaje typu', 'blink'], ['Dzienne i pozycyjne', 'Serwis', 'Instrukcja nie podaje typu', 'beam'], ['Przeciwmgielne', 'Serwis', 'Trzeba zdjąć zderzak', 'fog']] },
    { h: 'Tył, kombi', list: [['Pozycyjne i stop', 'P21/5W', '', 'brake'], ['Kierunkowskaz', 'PY21W', '', 'rblink'], ['Cofania', 'P21W', '', 'rear'], ['Przeciwmgielne', 'P21W', '', 'rear'], ['Trzecie światło stop', 'Serwis', '', 'brake'], ['Tablica rejestracyjna', 'C5W', 'Rurkowa', 'rear']] },
    { h: 'Bok i wnętrze', list: [['Kierunkowskaz boczny', 'W5W', '', 'blink'], ['Lampka sufitowa', 'W5W'], ['Drzwi i podłoga z przodu', 'W5W'], ['Bagażnik', 'W5W', '', 'boot']] },
    { h: 'Jak wyjąć tylną lampę', steps: ['Otwórz bagażnik i wyjmij boczną wykładzinę podłogową. W niektórych wersjach trzeba też zdjąć drzwiczki schowka.', 'Od środka poluzuj trzy śruby.', 'Od zewnątrz wyciągnij lampę, ciągnąc ją do tyłu.', 'Odepnij oprawkę i wymień żarówkę.'] },
    { note: 'Przy lewej lampie z głośnikiem w bagażniku najpierw odkręć trzy śruby głośnika i go wyjmij.' },
    { note: 'Przednie lampy instrukcja opisuje na przykładzie wersji pięciodrzwiowej.' },
    { warn: 'Wyłącz silnik i światła. Nie dotykaj szkła żarówki H7, trzymaj ją za trzonek.' }] },
  { id: 'fuses', name: 'Bezpieczniki', sub: 'Gdzie są i co chronią', scene: 'cabin', p: '5.27–5.28', parts: [
    { h: 'Gdzie są', steps: ['Skrzynka jest za klapką w desce, po lewej stronie kierownicy, nad pedałami.', 'Naciśnij zaczep i pociągnij klapkę do siebie.', 'Na klapce jest pinceta do wyjmowania bezpieczników i naklejka z ich rozmieszczeniem.'] },
    { h: 'Co chronią', note: 'Światła i wnętrze: oświetlenie wnętrza, kierunkowskazy, tablica wskaźników, lusterko wewnętrzne.\nSzyby i wycieraczki: ogrzewanie tylnej szyby, elektryczne szyby, wycieraczka tylna, spryskiwacze.\nKomfort: ogrzewane i elektryczne fotele, wentylacja, ogrzewanie, klimatyzacja, otwierany dach.\nDźwięk i gniazda: radio, wzmacniacz, gniazda akcesoriów, zapalniczka.\nJazda i bezpieczeństwo: klakson, blokada dla dzieci, hamulec parkingowy, systemy wspomagania, zasilanie przyczepy.' },
    { note: 'Część bezpieczników jest w komorze silnika. Dostęp do nich jest trudny, instrukcja odsyła do serwisu.' },
    { warn: 'Wkładaj tylko bezpiecznik o tym samym amperażu. Mocniejszy grozi pożarem. Wartości są na naklejce w klapce, instrukcja ich nie podaje.' }] },
  { id: 'wheel', name: 'Przebita opona', sub: 'Zmiana koła, moment dokręcania', scene: 'tyres', p: '5.10–5.14', parts: [
    { list: [['Moment dokręcania śrub', '130 Nm'], ['Z tylnymi kołami skrętnymi', '145 Nm', 'Układ 4Control'], ['Minimalny bieżnik', '1,6 mm'], ['Podniesienie koła', 'do 3 cm', 'Nad podłoże']] },
    { h: 'Zmiana koła', steps: ['Stań na płaskim i twardym podłożu, z dala od ruchu. Włącz awaryjne i ustaw trójkąt.', 'Zaciągnij hamulec i włącz bieg pierwszy lub wsteczny, a w automacie P. Pasażerowie wysiadają.', 'Poluzuj śruby koła, dopóki stoi na ziemi.', 'Ustaw podnośnik pod wzmocnieniem progu, przy strzałce najbliżej koła, i unieś auto.', 'Odkręć śruby i zmień koło. Jeśli zapas ma własne śruby, użyj ich tylko do niego.', 'Dociśnij koło śrubami, opuść auto, dokręć mocno i jak najszybciej sprawdź moment kluczem.'] },
    { h: 'Zestaw naprawczy', note: 'Działa tylko przy przebiciu bieżnika przedmiotem mniejszym niż 4 mm. Nie wyjmuj tego przedmiotu z opony. Naprawa jest tymczasowa.' },
    { note: 'Łańcuchy zakładaj tylko na przednie koła. Do opon 17" potrzebne są specjalne.' }] },
  { id: 'jump', name: 'Rozładowany akumulator', sub: 'Odpalanie z kabli', scene: 'service', p: '5.29–5.31', parts: [
    { steps: ['Auta nie mogą się stykać. W swoim wyłącz zapłon.', 'Uruchom silnik auta, które daje prąd, na średnich obrotach.', 'Przewód dodatni: najpierw do + rozładowanego, potem do + dającego prąd.', 'Przewód ujemny: najpierw do − dającego prąd, potem do − rozładowanego.', 'Odpal swój silnik.', 'Gdy zacznie pracować, zdejmij przewody w odwrotnej kolejności.'] },
    { note: 'Oba akumulatory muszą mieć 12 V, a ten dający prąd co najmniej taką samą pojemność.' },
    { note: 'W silnikach V6 akumulator jest w bagażniku. Kable podłącz do biegunów w komorze silnika, pod osłoną.' },
    { warn: 'Końcówki przewodów nie mogą się zetknąć. Bez iskier i ognia w pobliżu, akumulator może wybuchnąć.' }] },
  { id: 'tow', name: 'Holowanie', sub: 'Prędkość, zaczep, automat', scene: 'tail', p: '5.35–5.36', parts: [
    { list: [['Prędkość', 'do 25 km/h'], ['Automat na kołach', 'do 50 km', 'Tylko wyjątkowo, przodem, w pozycji N'], ['Przyczepa bez hamulca', 'do 650 kg'], ['Nacisk na hak', 'do 75 kg']] },
    { h: 'Zanim ruszysz', steps: ['Włóż kartę do czytnika. Zostaje tam przez całe holowanie.', 'Wciśnij sprzęgło i włącz jedynkę, a w automacie N lub R.', 'Przytrzymaj przycisk START przez 2 sekundy. Kierownica się odblokuje i zadziałają światła.', 'Zdejmij osłonę w zderzaku kluczykiem z karty.', 'Wkręć zaczep ręką do oporu i dociągnij kluczem do kół. Leży w zestawie narzędzi pod wykładziną bagażnika.', 'Po holowaniu naciśnij START dwa razy, żeby nie rozładować akumulatora.'] },
    { note: 'Auto z automatem najlepiej przewieźć na lawecie albo z uniesionym przodem.' },
    { warn: 'Przy wyłączonym silniku nie działa wspomaganie kierownicy ani hamulców.' }] },
  { id: 'card', name: 'Bateria w karcie', sub: 'Wymiana i awaryjny kluczyk', scene: 'cost', p: '5.32', parts: [
    { steps: ['Naciśnij przycisk na karcie i wyciągnij zapasowy kluczyk.', 'Odepnij osłonę zaczepem.', 'Naciśnij baterię z jednej strony i podnieś z drugiej.', 'Włóż nową zgodnie z biegunami. Model jest wpisany na osłonie.', 'Przy aucie naciśnij cztery razy dowolny przycisk karty. Komunikat zniknie przy następnym uruchomieniu.'] },
    { note: 'Bateria wytrzymuje około dwóch lat. Ze słabą baterią auto nadal odpali po włożeniu karty do czytnika.' }] },
  { id: 'wipers', name: 'Wycieraczki', sub: 'Wymiana piór', scene: 'front', p: '5.34', parts: [
    { h: 'Przód', steps: ['Włącz zapłon, ale nie silnik, i opuść dźwignię wycieraczek do oporu. Ramiona odsuną się od maski.', 'Unieś ramię, pociągnij zaczep i zsuń pióro.', 'Wsuń nowe pióro, aż się zatrzaśnie. Ustaw dźwignię w położeniu zatrzymania.'] },
    { h: 'Tył', steps: ['Podnieś ramię i obróć pióro do oporu.', 'Naciśnij zaczep, jeśli jest, i wyciągnij pióro.', 'Nowe załóż w odwrotnej kolejności.'] },
    { note: 'Pióra wymieniaj średnio raz w roku. Długości instrukcja nie podaje, zmierz stare i wpisz w „Twoje liczby”.' },
    { warn: 'Nie puszczaj ramienia bez pióra, może stłuc szybę.' }] },
  { id: 'fluids', name: 'Olej i płyny', sub: 'Poziomy i uzupełnianie', scene: 'service', p: '4.4–4.12', parts: [
    { list: [['Od MIN do MAX na bagnecie', '1,5–2 l', 'Zależnie od silnika'], ['Zbiornik paliwa', 'ok. 66 l']] },
    { h: 'Olej', steps: ['Sprawdzaj na płaskim, na zimnym silniku.', 'Po dolaniu odczekaj około 20 minut i sprawdź jeszcze raz.', 'Nie przekraczaj MAX. Jeśli jest za dużo, nie uruchamiaj silnika.'] },
    { h: 'Pozostałe', note: 'Płyn chłodniczy: między MINI i MAXI na zimnym silniku. Nie odkręcaj, gdy jest gorący.\nPłyn hamulcowy: opada wraz ze zużyciem klocków, ale nigdy poniżej MINI.\nSpryskiwacze: zimą płyn niezamarzający.' },
    { h: 'Ciśnienie w oponach', note: 'Wartości są na naklejce po otwarciu drzwi kierowcy, osobno dla jazdy zwykłej i autostrady. Mierz na zimnych oponach. Na ciepłych dodaj 0,2–0,3 bara. Z pełnym obciążeniem i przyczepą dodaj 0,2 bara i nie przekraczaj 100 km/h.' },
    { note: 'Klasy i ilości oleju ta instrukcja nie podaje, odsyła do książki przeglądów. Wpisz je w „Twoje liczby”.' }] },
  { id: 'size', name: 'Wymiary i masy', sub: 'Garaż, bagażnik dachowy, hak', scene: 'plan', p: '6.6–6.9', parts: [
    { h: 'Grandtour', list: [['Długość', '4,801 m'], ['Szerokość całkowita', '2,060 m'], ['Wysokość pustego auta', '1,445 m'], ['Rozstaw osi', '2,756 m'], ['Bagażnik dachowy z ładunkiem', 'do 80 kg'], ['Przyczepa z hamulcem', 'do 1500 kg', 'Nie więcej niż MTR minus MMAC z tabliczki'], ['Przyczepa bez hamulca', 'do 650 kg'], ['Akcesoria w gnieździe', 'do 120 W']] }] },
];
