// Baza kodów OBD-II. Kody ogólne (P0…, U0…) znaczą to samo w każdym aucie; przyczyny to typowe tropy, nie diagnoza.
// Wiersz: kod | nazwa | pilność (3 = nie zwlekaj, 2 = wkrótce, 1 = obserwuj) | typowe przyczyny
import { SERIES } from './obd.js';
const RAW = `
P0001|Regulator ilości paliwa: obwód przerwany|2|wtyczka lub wiązka regulatora; uszkodzony regulator na pompie
P0002|Regulator ilości paliwa: zakres lub działanie|2|zużyty regulator; opiłki w paliwie; zapchany filtr paliwa
P0016|Wał korbowy i wałek rozrządu: brak zgodności (rząd 1, czujnik A)|3|rozciągnięty łańcuch lub przeskoczony pasek; czujnik położenia; niski poziom oleju
P0010|Sterowanie fazami rozrządu: obwód elektrozaworu (rząd 1)|2|elektrozawór; wiązka; brudny olej
P0011|Wałek rozrządu: faza zbyt wczesna (rząd 1)|2|brudny lub zły olej; elektrozawór; koło zmiennych faz
P0014|Wałek wydechowy: faza zbyt wczesna (rząd 1)|2|olej; elektrozawór; koło zmiennych faz
P0030|Sonda lambda 1: obwód grzałki (rząd 1)|2|grzałka sondy; bezpiecznik; wiązka przy wydechu
P0036|Sonda lambda 2: obwód grzałki (rząd 1)|1|grzałka sondy; bezpiecznik; wiązka
P0045|Sterowanie turbosprężarką: obwód przerwany|2|elektrozawór lub siłownik turbiny; wtyczka; wiązka
P0046|Sterowanie turbosprężarką: zakres lub działanie|2|zapieczona geometria; siłownik; podciśnienie
P0069|Ciśnienie w dolocie i ciśnienie otoczenia: niezgodne|2|czujnik ciśnienia; zabrudzony króciec
P0087|Ciśnienie paliwa w szynie za niskie|3|zapchany filtr paliwa; pompa wysokiego ciśnienia; nieszczelny wtryskiwacz; zapowietrzenie
P0088|Ciśnienie paliwa w szynie za wysokie|3|regulator ciśnienia; czujnik ciśnienia w szynie; zatkany powrót
P0089|Regulator ciśnienia paliwa: działanie|2|regulator; zanieczyszczone paliwo; pompa
P0090|Regulator ciśnienia paliwa: obwód|2|wtyczka; wiązka; regulator
P0093|Duży wyciek w układzie paliwowym|3|nieszczelność przewodów; wtryskiwacze; pompa. Sprawdź, czy nie czuć paliwa
P0095|Czujnik temperatury dolotu 2: obwód|1|czujnik; wtyczka
P0100|Przepływomierz powietrza: obwód|2|wtyczka; wiązka; przepływomierz
P0101|Przepływomierz powietrza: zakres lub działanie|2|brudny przepływomierz; filtr powietrza; nieszczelny dolot; zapchany EGR
P0102|Przepływomierz: sygnał za niski|2|przepływomierz; wtyczka; nieszczelny dolot
P0103|Przepływomierz: sygnał za wysoki|2|przepływomierz; zwarcie w wiązce
P0105|Czujnik ciśnienia w kolektorze: obwód|2|czujnik; wtyczka; wiązka
P0106|Czujnik ciśnienia w kolektorze: zakres|2|zabrudzony czujnik; nieszczelny dolot
P0107|Czujnik ciśnienia w kolektorze: sygnał za niski|2|czujnik; brak zasilania; wiązka
P0108|Czujnik ciśnienia w kolektorze: sygnał za wysoki|2|czujnik; zwarcie; nadmierne doładowanie
P0110|Czujnik temperatury dolotu: obwód|1|czujnik; wtyczka
P0112|Czujnik temperatury dolotu: sygnał za niski|1|zwarcie do masy; czujnik
P0113|Czujnik temperatury dolotu: sygnał za wysoki|1|przerwa w obwodzie; czujnik
P0115|Czujnik temperatury płynu: obwód|2|czujnik; wtyczka; wiązka
P0116|Czujnik temperatury płynu: zakres|2|czujnik; termostat; niski poziom płynu
P0117|Czujnik temperatury płynu: sygnał za niski|2|zwarcie; czujnik
P0118|Czujnik temperatury płynu: sygnał za wysoki|2|przerwa w obwodzie; czujnik
P0120|Czujnik położenia przepustnicy lub pedału: obwód|2|czujnik; wtyczka; przepustnica
P0121|Czujnik położenia przepustnicy lub pedału: zakres|2|brudna przepustnica; czujnik
P0122|Czujnik przepustnicy lub pedału: sygnał za niski|2|czujnik; wiązka
P0123|Czujnik przepustnicy lub pedału: sygnał za wysoki|2|czujnik; wiązka
P0128|Termostat: silnik nie osiąga temperatury|1|termostat zablokowany w pozycji otwartej; czujnik temperatury; niski poziom płynu
P0130|Sonda lambda 1: obwód (rząd 1)|2|sonda; wiązka; nieszczelny wydech
P0131|Sonda lambda 1: napięcie za niskie|2|uboga mieszanka; nieszczelny wydech; sonda
P0132|Sonda lambda 1: napięcie za wysokie|2|bogata mieszanka; zwarcie; sonda
P0133|Sonda lambda 1: wolna reakcja|2|zużyta sonda; nieszczelny wydech
P0134|Sonda lambda 1: brak aktywności|2|sonda; wiązka; grzałka
P0135|Sonda lambda 1: grzałka|2|grzałka sondy; bezpiecznik
P0136|Sonda lambda 2: obwód (rząd 1)|1|sonda; wiązka
P0138|Sonda lambda 2: napięcie za wysokie|1|sonda; bogata mieszanka
P0140|Sonda lambda 2: brak aktywności|1|sonda; wiązka
P0141|Sonda lambda 2: grzałka|1|grzałka sondy; bezpiecznik
P0168|Temperatura paliwa za wysoka|2|czujnik; zatkany powrót paliwa
P0170|Korekta mieszanki: usterka (rząd 1)|2|nieszczelny dolot; przepływomierz; ciśnienie paliwa
P0171|Mieszanka zbyt uboga (rząd 1)|2|nieszczelny dolot; przepływomierz; ciśnienie paliwa; wtryskiwacze
P0172|Mieszanka zbyt bogata (rząd 1)|2|wtryskiwacze; ciśnienie paliwa; filtr powietrza; sonda
P0180|Czujnik temperatury paliwa: obwód|1|czujnik; wtyczka
P0190|Czujnik ciśnienia w szynie paliwa: obwód|3|czujnik; wtyczka; wiązka
P0191|Czujnik ciśnienia w szynie paliwa: zakres|2|czujnik; filtr paliwa; pompa
P0192|Czujnik ciśnienia w szynie: sygnał za niski|2|czujnik; zwarcie w wiązce
P0193|Czujnik ciśnienia w szynie: sygnał za wysoki|2|czujnik; wiązka
P0200|Obwód wtryskiwaczy: usterka|3|wiązka wtryskiwaczy; wtryskiwacz; sterownik
P0201|Wtryskiwacz cylindra 1: obwód|3|wtryskiwacz; wtyczka; wiązka
P0202|Wtryskiwacz cylindra 2: obwód|3|wtryskiwacz; wtyczka; wiązka
P0203|Wtryskiwacz cylindra 3: obwód|3|wtryskiwacz; wtyczka; wiązka
P0204|Wtryskiwacz cylindra 4: obwód|3|wtryskiwacz; wtyczka; wiązka
P0205|Wtryskiwacz cylindra 5: obwód|3|wtryskiwacz; wtyczka; wiązka
P0206|Wtryskiwacz cylindra 6: obwód|3|wtryskiwacz; wtyczka; wiązka
P0217|Przegrzanie silnika|3|zatrzymaj się i wyłącz silnik; brak płynu; termostat; pompa wody; wentylator
P0219|Przekroczone obroty silnika|2|zła redukcja biegu; sprzęgło
P0234|Zbyt wysokie doładowanie|3|zapieczona geometria turbiny; siłownik; czujnik ciśnienia
P0235|Czujnik doładowania: obwód|2|czujnik; wtyczka
P0236|Czujnik doładowania: zakres|2|czujnik; nieszczelne przewody
P0237|Czujnik doładowania: sygnał za niski|2|czujnik; wiązka
P0238|Czujnik doładowania: sygnał za wysoki|2|czujnik; wiązka
P0243|Elektrozawór doładowania: obwód|2|elektrozawór; wtyczka
P0251|Pompa wtryskowa: sterowanie dawką|3|regulator pompy; opiłki; filtr paliwa
P0263|Cylinder 1: nierówna praca|2|wtryskiwacz; kompresja
P0266|Cylinder 2: nierówna praca|2|wtryskiwacz; kompresja
P0269|Cylinder 3: nierówna praca|2|wtryskiwacz; kompresja
P0272|Cylinder 4: nierówna praca|2|wtryskiwacz; kompresja
P0299|Zbyt niskie doładowanie|2|nieszczelny przewód turbo; geometria; elektrozawór; filtr powietrza
P0300|Wypadanie zapłonów w różnych cylindrach|3|świece; cewki; paliwo; nieszczelny dolot. Jazda niszczy katalizator
P0301|Wypadanie zapłonu: cylinder 1|3|świeca; cewka; wtryskiwacz; kompresja
P0302|Wypadanie zapłonu: cylinder 2|3|świeca; cewka; wtryskiwacz; kompresja
P0303|Wypadanie zapłonu: cylinder 3|3|świeca; cewka; wtryskiwacz; kompresja
P0304|Wypadanie zapłonu: cylinder 4|3|świeca; cewka; wtryskiwacz; kompresja
P0305|Wypadanie zapłonu: cylinder 5|3|świeca; cewka; wtryskiwacz; kompresja
P0306|Wypadanie zapłonu: cylinder 6|3|świeca; cewka; wtryskiwacz; kompresja
P0313|Wypadanie zapłonów przy niskim poziomie paliwa|1|mało paliwa; pompa paliwa
P0325|Czujnik spalania stukowego: obwód|2|czujnik; wtyczka; wiązka
P0335|Czujnik położenia wału: obwód|3|czujnik; wtyczka; wieniec zębaty. Silnik może gasnąć
P0336|Czujnik położenia wału: zakres|3|czujnik; opiłki na czujniku; wieniec
P0340|Czujnik wałka rozrządu: obwód|3|czujnik; wtyczka; rozrząd
P0341|Czujnik wałka rozrządu: zakres|3|czujnik; ustawienie rozrządu
P0351|Cewka zapłonowa A: obwód|3|cewka; wtyczka
P0352|Cewka zapłonowa B: obwód|3|cewka; wtyczka
P0353|Cewka zapłonowa C: obwód|3|cewka; wtyczka
P0354|Cewka zapłonowa D: obwód|3|cewka; wtyczka
P0380|Świece żarowe: obwód A|1|świeca żarowa; przekaźnik świec
P0381|Kontrolka świec żarowych: obwód|1|kontrolka; wiązka
P0400|Recyrkulacja spalin (EGR): przepływ|2|zabrudzony EGR; podciśnienie
P0401|EGR: przepływ za mały|2|nagar w EGR lub kolektorze; zablokowany zawór
P0402|EGR: przepływ za duży|2|zawór EGR nie domyka się
P0403|EGR: obwód sterowania|2|zawór EGR; wtyczka
P0404|EGR: zakres lub działanie|2|nagar; silniczek zaworu
P0405|Czujnik EGR A: sygnał za niski|2|czujnik położenia; wiązka
P0406|Czujnik EGR A: sygnał za wysoki|2|czujnik położenia; wiązka
P0409|Czujnik EGR A: obwód|2|czujnik położenia; wtyczka
P0420|Katalizator: sprawność poniżej progu (rząd 1)|2|zużyty katalizator; sonda lambda; nieszczelny wydech
P0430|Katalizator: sprawność poniżej progu (rząd 2)|2|zużyty katalizator; sonda lambda; nieszczelny wydech
P0440|Odpowietrzanie zbiornika: usterka|1|korek wlewu; zawór; przewody
P0441|Odpowietrzanie zbiornika: przepływ|1|elektrozawór; przewody
P0443|Elektrozawór oparów paliwa: obwód|1|elektrozawór; wtyczka
P0460|Czujnik poziomu paliwa: obwód|1|pływak; wtyczka
P0470|Czujnik ciśnienia spalin: obwód|2|czujnik; wiązka
P0471|Czujnik ciśnienia spalin: zakres|2|zatkany króciec; czujnik; filtr DPF
P0480|Wentylator chłodnicy 1: obwód|3|przekaźnik; silnik wentylatora; bezpiecznik. Uważaj w korku
P0481|Wentylator chłodnicy 2: obwód|2|przekaźnik; rezystor; silnik wentylatora
P0487|Przepustnica układu EGR: obwód|2|przepustnica; wtyczka
P0488|Przepustnica układu EGR: zakres|2|nagar; silniczek przepustnicy
P0500|Czujnik prędkości pojazdu|2|czujnik ABS; wiązka
P0504|Włącznik świateł stop: niezgodność|2|włącznik pedału hamulca. Sprawdź, czy świecą światła stop
P0505|Bieg jałowy: sterowanie|2|brudna przepustnica; nieszczelny dolot
P0506|Obroty jałowe za niskie|1|przepustnica; nieszczelność
P0507|Obroty jałowe za wysokie|1|nieszczelny dolot; przepustnica
P0520|Czujnik ciśnienia oleju: obwód|3|czujnik; wtyczka. Sprawdź poziom oleju przed jazdą
P0521|Czujnik ciśnienia oleju: zakres|3|poziom oleju; czujnik; pompa oleju
P0522|Czujnik ciśnienia oleju: sygnał za niski|3|nie jedź, dopóki nie sprawdzisz poziomu i ciśnienia oleju; czujnik
P0524|Ciśnienie oleju za niskie|3|wyłącz silnik; brak oleju; pompa; panewki
P0530|Czujnik ciśnienia klimatyzacji: obwód|1|czujnik; wtyczka
P0544|Czujnik temperatury spalin: obwód|2|czujnik; wtyczka
P0546|Czujnik temperatury spalin: sygnał za wysoki|2|czujnik; przerwa w obwodzie
P0560|Napięcie instalacji: usterka|2|akumulator; alternator; masa
P0562|Napięcie instalacji za niskie|2|akumulator; alternator; pasek osprzętu
P0563|Napięcie instalacji za wysokie|2|regulator napięcia alternatora
P0571|Włącznik hamulca A: obwód|2|włącznik pedału hamulca
P0600|Komunikacja wewnątrz sterowników|2|wiązka; słaby akumulator; sterownik
P0601|Sterownik silnika: suma kontrolna pamięci|3|sterownik; błędne oprogramowanie
P0606|Sterownik silnika: procesor|3|sterownik; zasilanie i masa
P0611|Sterownik wtryskiwaczy: działanie|3|sterownik; wtryskiwacze
P0627|Pompa paliwa: obwód|3|przekaźnik; pompa; bezpiecznik
P0638|Przepustnica: zakres sterowania (rząd 1)|2|brudna przepustnica; silniczek
P0641|Napięcie odniesienia A czujników|2|zwarcie jednego z czujników; wiązka
P0651|Napięcie odniesienia B czujników|2|zwarcie jednego z czujników; wiązka
P0670|Moduł świec żarowych: obwód|1|przekaźnik świec; bezpiecznik
P0671|Świeca żarowa cylindra 1|1|świeca żarowa; wtyczka
P0672|Świeca żarowa cylindra 2|1|świeca żarowa; wtyczka
P0673|Świeca żarowa cylindra 3|1|świeca żarowa; wtyczka
P0674|Świeca żarowa cylindra 4|1|świeca żarowa; wtyczka
P0683|Moduł świec żarowych: brak komunikacji|1|przekaźnik świec; wiązka
P0685|Przekaźnik zasilania sterownika: obwód|3|przekaźnik; bezpiecznik
P0700|Automatyczna skrzynia: zgłoszony błąd|2|odczytaj kody ze sterownika skrzyni
P0715|Czujnik obrotów wejściowych skrzyni|2|czujnik; wiązka
P0720|Czujnik obrotów wyjściowych skrzyni|2|czujnik; wiązka
P0730|Nieprawidłowe przełożenie biegu|3|poziom oleju w skrzyni; zużycie skrzyni
P0741|Sprzęgło konwertera: działanie|2|olej skrzyni; elektrozawór; konwerter
P2002|Filtr DPF: sprawność poniżej progu (rząd 1)|2|zużyty lub uszkodzony filtr; czujnik różnicy ciśnień
P2015|Klapy kolektora dolotowego: położenie|2|cięgno klap; czujnik; nagar
P2100|Silniczek przepustnicy: obwód|3|przepustnica; wtyczka
P2101|Silniczek przepustnicy: zakres|2|brudna przepustnica; silniczek
P2122|Czujnik pedału gazu D: sygnał za niski|2|pedał gazu; wtyczka
P2123|Czujnik pedału gazu D: sygnał za wysoki|2|pedał gazu; wtyczka
P2135|Czujniki przepustnicy: niezgodność|3|przepustnica; wiązka
P2138|Czujniki pedału gazu: niezgodność|3|pedał gazu; wtyczka
P2146|Zasilanie grupy A wtryskiwaczy|3|wiązka; wtryskiwacz; sterownik
P2263|Turbosprężarka: wydajność doładowania|2|nieszczelny dolot; geometria turbiny; siłownik
P2279|Nieszczelność układu dolotowego|2|przewody turbo; opaski; uszczelki
P2413|EGR: działanie układu|2|zawór EGR; nagar
P2452|Czujnik różnicy ciśnień DPF: obwód|2|czujnik; wtyczka
P2453|Czujnik różnicy ciśnień DPF: zakres|2|zatkane wężyki; czujnik
P2454|Czujnik różnicy ciśnień DPF: sygnał za niski|2|pęknięty wężyk; czujnik
P2455|Czujnik różnicy ciśnień DPF: sygnał za wysoki|2|zapchany DPF; czujnik
P2458|Regeneracja DPF: czas trwania|2|przerywane regeneracje; krótkie trasy; EGR
P2459|Regeneracja DPF: zbyt częsta|2|wtryskiwacze; EGR; zużyty filtr
P2463|DPF: nadmiar sadzy|3|zapchany filtr. Potrzebna regeneracja; nie ignoruj kontrolki
P2562|Czujnik położenia turbiny: obwód|2|siłownik turbiny; wtyczka
P2563|Czujnik położenia turbiny: zakres|2|zapieczona geometria; siłownik
U0001|Szybka magistrala CAN: usterka|3|wiązka; wtyczki; słaby akumulator
U0100|Brak łączności ze sterownikiem silnika|3|zasilanie sterownika; wiązka CAN
U0101|Brak łączności ze sterownikiem skrzyni|3|zasilanie; wiązka CAN
U0121|Brak łączności z ABS|3|moduł ABS; bezpiecznik; wiązka
U0131|Brak łączności ze wspomaganiem kierownicy|3|moduł wspomagania; bezpiecznik
U0140|Brak łączności z modułem nadwozia|2|moduł nadwozia; akumulator; wiązka
U0151|Brak łączności z modułem poduszek|3|moduł poduszek; wtyczki
U0155|Brak łączności z zestawem wskaźników|2|zegary; wiązka
`;
const OWN = RAW.trim().split('\n').map(l => { const [code, name, sev, why] = l.split('|'); return { code, name, sev: +sev, why: why.split(';').map(s => s.trim()) }; });
const K = new Set(OWN.map(c => c.code));
export const CODES = [...OWN, ...SERIES.filter(c => !K.has(c.code))].sort((a, b) => a.code < b.code ? -1 : 1);
export const SEV = { 3: 'Nie zwlekaj', 2: 'Sprawdź wkrótce', 1: 'Obserwuj' };
export const norm = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
// Co da się powiedzieć o kodzie spoza bazy z samej jego budowy
export function explain(code) {
  const m = /^([PBCU])([0-3])([0-9A-F])[0-9A-F]{2}$/.exec(norm(code)); if (!m) return null;
  const sys = { P: 'silnik i napęd', B: 'nadwozie i wyposażenie', C: 'podwozie, ABS, ESP', U: 'komunikacja sterowników' }[m[1]];
  const own = m[1] === 'P' ? m[2] === '1' || (m[2] === '3' && /[0-3]/.test(m[3])) : m[2] === '1' || m[2] === '2';
  const sub = m[1] === 'P' && (m[2] === '0' || m[2] === '2') ? { 0: 'paliwo, powietrze i emisja', 1: 'paliwo i powietrze', 2: 'wtrysk', 3: 'zapłon i wypadanie zapłonów', 4: 'emisja spalin', 5: 'prędkość i bieg jałowy', 6: 'sterownik i jego obwody', 7: 'skrzynia biegów', 8: 'skrzynia biegów', 9: 'skrzynia biegów' }[m[3]] : '';
  return { sys, own, sub };
}
