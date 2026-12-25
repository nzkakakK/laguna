// Kody Renault z podziałem na moduły, tak jak pokazuje je CLIP. Ten sam numer DF w każdym module znaczy co innego.
// Opisy opracowane po polsku na podstawie publicznych list kodów Renault z epoki Laguny III. Wiersz: DF | kod DTC | nazwa | pilność
import { CODES } from './codes.js';
export const MODS = { diesel: 'Wtrysk diesel', petrol: 'Wtrysk benzyna', abs: 'ABS i ESP', epb: 'Hamulec postojowy', eps: 'Wspomaganie', bag: 'Poduszki', uch: 'UCH', upc: 'UPC', clim: 'Klimatyzacja', light: 'Reflektory', park: 'Parkowanie', dash: 'Zegary', auto: 'Skrzynia', net: 'Sieć', media: 'Multimedia', other: 'Pozostałe' };
const RAW = {
diesel: `
DF001|0115|Obwód czujnika temperatury płynu chłodzącego|2
DF002|0110|Obwód czujnika temperatury powietrza|1
DF003|0105|Obwód czujnika ciśnienia atmosferycznego|2
DF004|0235,012A|Obwód czujnika ciśnienia doładowania|2
DF005|0335|Obwód czujnika obrotów silnika|3
DF007|0190|Obwód czujnika ciśnienia w szynie paliwowej|3
DF008|0225|Potencjometr pedału gazu: obwód ścieżki 1|3
DF009|2120|Potencjometr pedału gazu: obwód ścieżki 2|3
DF010|0409,1486|Obwód czujnika położenia zaworu EGR|2
DF011|0641|Napięcie zasilania czujników nr 1|3
DF012|0651|Napięcie zasilania czujników nr 2|3
DF013|0697|Napięcie zasilania czujników nr 3|3
DF014|0500|Obwód informacji o prędkości pojazdu|2
DF015|0657,0685|Obwód sterowania głównym przekaźnikiem|3
DF016|0403|Obwód sterowania zaworem EGR|2
DF017|0380,0382|Obwód sterowania świecami żarowymi|2
DF018||Obwód wentylatora chłodnicy, wolny bieg|2
DF019||Obwód wentylatora chłodnicy, szybki bieg|3
DF024|0231|Obwód sterowania niskim ciśnieniem paliwa|3
DF025|0380,0670|Łączność diagnostyczna ze sterownikiem świec żarowych|2
DF026|0201|Obwód wtryskiwacza cylindra 1|3
DF027|0202|Obwód wtryskiwacza cylindra 2|3
DF028|0203|Obwód wtryskiwacza cylindra 3|3
DF029|0204|Obwód wtryskiwacza cylindra 4|3
DF032|1641|Obwód przekaźnika nagrzewnicy 1|1
DF033|1642|Obwód przekaźnika nagrzewnicy 2|1
DF034|1643|Obwód przekaźnika nagrzewnicy 3|1
DF037|0513,C167|Immobilizer|3
DF038|0606|Sterownik wtrysku|3
DF039|0110|Obwód czujnika temperatury powietrza w dolocie|1
DF040|0201|Obwód wtryskiwacza cylindra 1|3
DF041|0202|Obwód wtryskiwacza cylindra 2|3
DF042|0203|Obwód wtryskiwacza cylindra 3|3
DF043|0204|Obwód wtryskiwacza cylindra 4|3
DF046|0560|Napięcie akumulatora|2
DF047|0560,0615|Napięcie zasilania sterownika|2
DF049|0530|Obwód czujnika czynnika klimatyzacji|1
DF050|0571|Obwód włącznika świateł stop|2
DF051|0564,0575|Funkcja tempomatu i ogranicznika prędkości|1
DF052|0200|Obwód sterowania wtryskiwaczami|3
DF053|0089|Regulacja ciśnienia w szynie|3
DF054|0045,0033|Obwód elektrozaworu sterowania turbiną|2
DF055|0243|Obwód regulacji ciśnienia doładowania|2
DF056|0100|Obwód przepływomierza powietrza|2
DF057|2264|Obwód czujnika wody w paliwie|2
DF059|0301|Wypadanie spalania w cylindrze 1|3
DF060|0302|Wypadanie spalania w cylindrze 2|3
DF061|0303|Wypadanie spalania w cylindrze 3|3
DF062|0304|Wypadanie spalania w cylindrze 4|3
DF063|0305|Wypadanie spalania w cylindrze 5|3
DF064|0306|Wypadanie spalania w cylindrze 6|3
DF065|0300|Wypadanie spalania|3
DF066|0611|Kody wtryskiwaczy w sterowniku|3
DF067|0638|Obwód sterowania klapą dolotu|2
DF069|1620|Odebrana informacja o zderzeniu|3
DF070|0830|Obwód włącznika sprzęgła|1
DF089|0235|Obwód czujnika ciśnienia w kolektorze|2
DF090|0500|Obwód czujnika prędkości pojazdu|2
DF091|0500|Informacja o prędkości pojazdu|2
DF097|0340|Obwód czujnika położenia wałka rozrządu|3
DF098|0180|Obwód czujnika temperatury paliwa|1
DF101|C121|Łączność z ABS i ESP|3
DF107|0604|Pamięć sterownika wtrysku|3
DF112|0340|Obwód czujnika położenia wałka rozrządu|3
DF113|0608|Napięcie zasilania czujników|3
DF114|0400|Obwód elektrozaworu EGR|2
DF116|C001|Sieć multipleksowa|3
DF117|0487|Przesunięcie położenia zaworu EGR|2
DF118|0409|Sterowanie elektrozaworem EGR|2
DF119|0365|Sygnał czujnika wałka rozrządu|3
DF120|0335,0385|Sygnał czujnika obrotów silnika|3
DF121|0325|Obwód czujnika drgań silnika|2
DF122|0609|Zasilanie potencjometru pedału gazu, ścieżka 2|3
DF130|0087|Wydajność układu wysokiego ciśnienia|3
DF195|0016|Zgodność czujników wałka i obrotów silnika|3
DF200|2226|Czujnik ciśnienia atmosferycznego|2
DF201|0101|Informacja z przepływomierza|2
DF209|0409|Obwód czujnika położenia zaworu EGR|2
DF265||Wtryskiwacz nr 1|3
DF266||Wtryskiwacz nr 2|3
DF267||Wtryskiwacz nr 3|3
DF268||Wtryskiwacz nr 4|3
DF272|0487|Obwód sterowania zaworem EGR|2
DF293|2264|Czujnik wody w paliwie|2
DF297|2002|Filtr cząstek stałych|3
DF304|245A|Obwód obejścia chłodnicy EGR|2
DF308||Zapchany filtr cząstek stałych|3
DF309||Czujnik temperatury za filtrem cząstek|2
DF310|1544|Czujnik temperatury przed filtrem cząstek|2
DF311||Przekroczona liczba nieudanych wypaleń filtra|3
DF315||Czujnik różnicy ciśnień filtra cząstek|2
DF319|0340|Obwód czujnika wałka rozrządu|3
DF323|2119|Klapa dolotu powietrza|2
DF342|0650|Obwód kontrolki silnika|1
DF374|060B|Sterownik wtrysku|3
DF394|0420|Niska sprawność katalizatora|2
DF398||Usterka działania układu paliwowego|3
DF409|0461|Obwód czujnika poziomu paliwa|1
DF532|2502|Informacja o ładowaniu z alternatora|2
DF559|0480|Przekaźnik wolnego biegu wentylatora|2
DF567|160C|Sterownik wtrysku|3
DF569|2263|Układ doładowania|3
DF619|0402|Zawór EGR zablokowany w pozycji otwartej|3
DF631|0703|Informacja z włącznika hamulca|2
DF641|2100|Obwód klapy dolotu|2
DF644|0001|Obwód regulatora wydatku paliwa|3
DF645|0638|Regulacja położenia klapy dolotu|2
DF646|0120|Czujnik położenia klapy dolotu|2
DF647|0488|Regulacja położenia zaworu EGR|2
DF648|060A|Sterownik wtrysku|3
DF651|0470|Obwód czujnika ciśnienia przed turbiną|2
DF652|0544|Obwód czujnika temperatury przed turbiną|2
DF653|0263|Korekta dawki wtrysku, cylinder 1|2
DF654|0266|Korekta dawki wtrysku, cylinder 2|2
DF655|0269|Korekta dawki wtrysku, cylinder 3|2
DF656|0272|Korekta dawki wtrysku, cylinder 4|2
DF717||Ciśnienie przed filtrem cząstek|2
DF721|0217|Przegrzanie silnika|3
DF771|0002|Adaptacja regulacji wydatku paliwa|2
DF778|2080|Regulacja temperatury przed turbiną|2
DF885|0087|Ciśnienie w szynie paliwowej|3
DF887|0226|Położenie pedałów gazu i hamulca|3
DF890||Jazda podczas wypalania filtra cząstek|1
DF891||Zasilanie wtryskiwaczy, grupa 1|3
DF892||Zasilanie wtryskiwaczy, grupa 2|3
DF895||Regulacja ciśnienia na szynie|3
DF896||Regulacja ciśnienia na pompie|3
DF897|0090|Obwód regulatora ciśnienia na pompie|3
DF898||Obwód regulatora ciśnienia na szynie|3
DF899||Przekroczona temperatura wypalania filtra|3
DF974|0225|Potencjometr pedału gazu: obwód ścieżki 1|3
DF975|2120|Potencjometr pedału gazu: obwód ścieżki 2|3
DF987|0575|Przyciski tempomatu i ogranicznika|1
DF991|1205|Obwód wtryskiwacza filtra cząstek|2
DF992|1644|Sterowanie przekaźnikiem nagrzewnicy 1|1
DF993|1645|Sterowanie przekaźnikiem nagrzewnicy 2|1
DF994|1646|Sterowanie przekaźnikiem nagrzewnicy 3|1
DF997|1650|Łączność ze sterownikiem nagrzewnic|1
DF998|0471|Ciśnienie na wejściu turbiny|2
DF1001|1545|Regulacja temperatury przed filtrem cząstek|2
DF1012|1525|Niezgodne dane dla tempomatu i ogranicznika|1
DF1013|0525|Kontrola wejść tempomatu|1
DF1014|0574|Zgodność prędkości pojazdu|2
DF1015|0504|Zgodność styków włącznika hamulca|2
DF1016|0833|Zgodność styków sprzęgła|1
DF1017|061A|Sterownik wtrysku|3
DF1018|062B|Sterownik wtrysku|3
DF1020|253F|Rozrzedzenie oleju silnikowego paliwem|3
DF1063|C415|Dane z ABS i ESP|2
DF1067||Obwód czujnika koła zamachowego|3
DF1068|0530|Napięcie czujnika ciśnienia klimatyzacji|1
DF1069||Nieskonfigurowane świece żarowe|1
DF1070||Zacinająca się sprężarka klimatyzacji|2
DF1089|012B|Zgodność ciśnienia doładowania|2
DF1195|047A|Obwód czujnika ciśnienia filtra cząstek|2
DF1196|047B|Czujnik ciśnienia filtra cząstek|2
DF1237|0403|Obwód sterowania zaworem EGR|2
DF1252|1632|Obwód elektrowtryskiwacza filtra cząstek|2
DF1331|2503|Niskie napięcie instalacji|2
DF1334|2031|Obwód czujnika temperatury przed katalizatorem|2
DF1355|1656|Łączność ze sterownikiem skrzyni|2
DF045|0382|Obwód sterownika świec żarowych|2
DF058||Napięcie odniesienia czujników|3
DF102|0204|Obwód wtryskiwacza cylindra 4|3
DF111|0645|Obwód przekaźnika klimatyzacji|1
DF115|0235|Obwód czujnika ciśnienia w kolektorze|2
DF124|1641|Obwód przekaźnika nagrzewnicy 1|1
DF132|0303|Spalanie w cylindrze 3|3
DF133|0304|Spalanie w cylindrze 4|3
DF134|0325|Obwód czujnika drgań silnika|2
DF136|0200|Sterowanie wtryskiwaczami|3
DF137|0089|Regulacja ciśnienia w szynie|3
DF163|0400|Obwód sterowania zaworem EGR|2
DF172|2264|Obwód czujnika wody w paliwie|2
DF208|0033|Obwód elektrozaworu ciśnienia doładowania|2
DF247|0087|Wydajność układu wysokiego ciśnienia|3
DF424||Niespójny sygnał czujnika ciśnienia paliwa|3`,
petrol: `
DF001|0115|Obwód czujnika temperatury płynu chłodzącego|2
DF002|0110|Obwód czujnika temperatury powietrza|1
DF005|0335|Obwód czujnika obrotów silnika|3
DF008|0225|Potencjometr pedału gazu: obwód ścieżki 1|3
DF009|2120|Potencjometr pedału gazu: obwód ścieżki 2|3
DF011|0641|Napięcie zasilania czujników nr 1|3
DF012|0651|Napięcie zasilania czujników nr 2|3
DF026|0201|Obwód wtryskiwacza cylindra 1|3
DF027|0202|Obwód wtryskiwacza cylindra 2|3
DF028|0203|Obwód wtryskiwacza cylindra 3|3
DF029|0204|Obwód wtryskiwacza cylindra 4|3
DF037|0513|Immobilizer|3
DF038|0606|Sterownik wtrysku|3
DF046|0560|Napięcie akumulatora|2
DF049|0530|Obwód czujnika czynnika klimatyzacji|1
DF059|0301|Wypadanie zapłonów w cylindrze 1|3
DF060|0302|Wypadanie zapłonów w cylindrze 2|3
DF061|0303|Wypadanie zapłonów w cylindrze 3|3
DF062|0304|Wypadanie zapłonów w cylindrze 4|3
DF065|0300|Wypadanie zapłonów|3
DF072|0351|Obwód cewki zapłonowej cylindra 1|3
DF073|0352|Obwód cewki zapłonowej cylindra 2|3
DF074|0353|Obwód cewki zapłonowej cylindra 3|3
DF075|0354|Obwód cewki zapłonowej cylindra 4|3
DF078|2101|Obwód sterowania przepustnicą|3
DF079|0638|Sterowanie przepustnicą|3
DF080|0010|Obwód zmiennych faz rozrządu|2
DF081|0443|Obwód elektrozaworu pochłaniacza par paliwa|1
DF082|0135|Obwód grzałki sondy lambda przed katalizatorem|2
DF083|0141|Obwód grzałki sondy lambda za katalizatorem|1
DF084|0685|Obwód przekaźnika elementów wykonawczych|3
DF085|0627|Obwód przekaźnika pompy paliwa|3
DF088|0325|Obwód czujnika spalania stukowego|2
DF089|0105|Obwód czujnika ciśnienia w kolektorze|2
DF091|0500|Informacja o prędkości pojazdu|2
DF092|0130|Obwód sondy lambda przed katalizatorem|2
DF093|0136|Obwód sondy lambda za katalizatorem|1
DF095|0120|Potencjometr przepustnicy: obwód ścieżki 1|3
DF096|0220|Potencjometr przepustnicy: obwód ścieżki 2|3
DF097|0340|Obwód czujnika wałka rozrządu|3
DF099|C101|Łączność ze skrzynią automatyczną|3
DF100|C155|Łączność z zegarami|2
DF101|C122|Łączność z ESP|3
DF105|0585|Obwód włącznika tempomatu i ogranicznika|1
DF106|0575|Przyciski tempomatu na kierownicy|1
DF109|0313|Wypadanie zapłonów przy małej ilości paliwa|2
DF110|0420|Katalizator|2
DF125|0315|Nauka momentu obrotowego|1
DF126|1604|Grzałka dogrzewania kabiny|1
DF127|0703|Obwód włącznika hamulca 1|2
DF128|0571|Obwód włącznika hamulca 2|2
DF138||Obwód pedału sprzęgła|1
DF361||Sterowanie cewką zapłonową, cylindry 1 i 4|3
DF362||Sterowanie cewką zapłonową, cylindry 2 i 3|3
DF436||Wykryte wypadanie zapłonów|3
DF455||Sygnał małej ilości paliwa|1
DF457||Wieniec czujnika obrotów na kole zamachowym|2
DF549||Obwód odpowietrzania pochłaniacza par|1
DF601||Zasilanie grzałki sondy przed katalizatorem|2
DF602||Zasilanie grzałki sondy za katalizatorem|1`,
abs: `
DF001|50CC|Zasilanie sterownika ABS|3
DF006|501F|Obwód czujnika prędkości, lewe przednie koło|3
DF007|503F|Obwód czujnika prędkości, lewe tylne koło|3
DF017|50C3|Sterownik ABS|3
DF020|50C3|Niezaprogramowany indeks tachometryczny|2
DF026|500F|Obwód czujnika prędkości, prawe przednie koło|3
DF027|502F|Obwód czujnika prędkości, prawe tylne koło|3
DF055|50C3|Niezaprogramowane parametry pojazdu|2
DF063|5046|Niezgodne prędkości kół|3
DF066|5180|Brak danych z wtrysku|2
DF090|5041|Pierścień czujnika, prawe przednie koło|3
DF091|5042|Pierścień czujnika, lewe przednie koło|3
DF092|5043|Pierścień czujnika, prawe tylne koło|3
DF093|5044|Pierścień czujnika, lewe tylne koło|3
DF097|5188|Brak danych ze skrzyni automatycznej|2
DF126|50F4|Niewiarygodne dane czujnika zespolonego|3
DF152|50E6|Sieć multipleksowa wyłączona|3
DF153|50C3|Sieć multipleksowa|3
DF186|5182|Brak danych z zegarów|2
DF187|50CE|Obwód przekaźnika świateł stop|3
DF188|50C6|Obwód włącznika świateł stop|2
DF189|50F4|Obwód czujnika zespolonego|3
DF190|50F4|Czujnik zespolony|3
DF191|50C9|Obwód przycisku ESP|1
DF193|5180|Błędne dane z wtrysku|2
DF194|5158|Błędne dane ze wspomagania|2
DF195|5188|Błędne dane ze skrzyni automatycznej|2
DF196|5158|Brak danych ze wspomagania|2
|4063|Czujnik kąta skrętu kierownicy|3
|D400|Błędne dane z układu 4Control|2
DF224||Funkcja ESP wyłączona|2
DF225||Funkcje ESP i kontroli trakcji wyłączone|2
DF248||Wyłączona kompensacja zużycia|1
DF258||Szybki spadek ciśnienia hydraulicznego|3
DF279||Sterownik ABS i ESP|3`,
epb: `
DF003|50C3|Sterownik hamulca postojowego|3
DF004|50CA|Sterownik hamulca postojowego|3
DF006|50C5|Konfiguracja sterownika hamulca|2
DF015|5166|Obwód czujnika położenia sprzęgła|2
DF016|50CB|Obwód kontrolki hamulca postojowego|2
DF046|516F|Hamulec zwolniony awaryjnie albo usterka silnika lub linek|3
|50C6|Usterka elektryczna wewnątrz sterownika|3
|9561|Obwód włącznika położenia sprzęgła|2
|C412|Błędny sygnał z UPC|2`,
eps: `
DF001|5660|Zabezpieczenie termiczne silnika wspomagania|2
DF002|5608,5640|Sterownik wspomagania|3
DF017|5630|Obwód silnika wspomagania|3
DF020|5601|Zasilanie sterownika wspomagania|3
DF023|5622|Zasilanie po włączeniu zapłonu|3
DF028|5621|Brak informacji o obrotach silnika|2
DF033|D000|Sieć multipleksowa|3
DF035|5606|Silnik wspomagania|3
DF037|5650|Napięcie akumulatora|3
DF038|5605,5610|Czujnik kąta skrętu|3
DF039|5603|Obwód czujnika momentu|3
DF043|5620|Prędkość pojazdu|2
DF048|5602|Obwód czujnika momentu|3
DF050|5601|Czujnik momentu, sygnał 2|3
DF053|5602|Konfiguracja sterownika wspomagania|2
DF054|5600,5604|Czujnik momentu|3
DF055|5607|Pamięć sterownika wspomagania|3
DF057|5609|Informacja o prędkości z sieci|2
DF059|5603|Czujnik kąta skrętu|3`,
bag: `
DF001|9080|Sterownik poduszek|3
DF002|9042|Napięcie zasilania sterownika poduszek|3
DF010|9040|Obwód kontrolki usterki poduszek|2
DF028|9041|Obwód kontrolki poduszki pasażera|2
DF034|907E|Zablokowany sterownik poduszek|3
DF039|9035|Obwód czujnika bocznego kierowcy|3
DF040|9036|Obwód czujnika bocznego pasażera|3
DF053|9031|Konfiguracja czujnika położenia fotela kierowcy|2
DF060|9050|Sieć multipleksowa|3
DF065|9031|Obwód czujnika położenia fotela kierowcy|3
DF066|900E|Obwód bocznej poduszki, tył od strony pasażera|3
DF067|900D|Obwód bocznej poduszki, tył od strony kierowcy|3
DF068|900C|Obwód bocznej poduszki pasażera z przodu|3
DF069|900A|Obwód kurtyny od strony pasażera|3
DF070|9009|Obwód kurtyny od strony kierowcy|3
DF071|9008|Przednia poduszka kierowcy: obwód 2|3
DF072|9007|Przednia poduszka kierowcy: obwód 1|3
DF074|9006|Przednia poduszka pasażera: obwód 2|3
DF075|9005|Przednia poduszka pasażera: obwód 1|3
DF077|900B|Obwód bocznej poduszki kierowcy z przodu|3
DF091|9034|Obwód wyłącznika poduszki pasażera|3
DF193|907C|Zmiana stanu blokady poduszki pasażera|1
DF194|907F|Sterownik do wymiany po zderzeniu|3
DF210|9014|Obwód napinaczy klamer z przodu|3
DF212|901A|Obwód tylnej poduszki, strona kierowcy|3
DF213|901B|Obwód tylnej poduszki, strona pasażera|3
DF214|9034|Konfiguracja wyłącznika poduszki|2
DF227|9026|Obwód czujnika tylnego pasa, strona kierowcy|2
DF228|9027|Obwód czujnika tylnego pasa, strona pasażera|2
DF232|9051|Obwód czujnika klamry pasa kierowcy|2
DF233|9052|Obwód czujnika klamry pasa pasażera|2
DF234|9053|Obwód czujnika obecności pasażera|2
DF239|9017|Obwód zwijaczy tylnych pasów|3
DF240|9001|Obwód napinacza w siedzisku kierowcy|3
DF241|9002|Obwód napinacza w siedzisku pasażera|3
DF242|907B|Konfiguracja strony kierownicy|1
DF377||Napinacz pasa kierowcy|3
DF415||Kontrolka wyłączonej poduszki|2`,
upc: `
DF005||Wewnętrzna usterka elektroniki UPC|3
DF006|920E|Sterownik UPC|3
DF007|9211|Połączenie UPC z alternatorem|3
DF009|9214|Obwód zasilania po zapłonie|3
DF012|9210|Alternator|3
DF013|920F|Regulacja napięcia ładowania|3
DF014|9217|Obwód lewych świateł pozycyjnych|2
DF015|9218|Obwód prawych świateł pozycyjnych|2
DF016|9215|Obwód lewego światła mijania|3
DF017|9216|Obwód prawego światła mijania|3
DF018|921B|Obwód lewego światła drogowego|2
DF019|921C|Obwód prawego światła drogowego|2
DF020|921D|Obwód przednich świateł przeciwmgielnych|1
DF021|9226|Obwód świateł cofania|2
DF022|921E|Obwód ogrzewania tylnej szyby|1
DF023|921A|Obwód przednich wycieraczek|2
DF024|9222|Zasilanie sterownika gazu LPG|2
DF025|9223|Zasilanie wspomagania i poduszek|3
DF026|9224|Zasilanie skrzyni automatycznej|3
DF027|9225|Zasilanie akcesoriów|2
DF029|9221|Zasilanie wtrysku i blokady kierownicy|3
DF030|9219|Obwód zasilania sprężarki klimatyzacji|1
DF031|921F|Obwód spryskiwaczy reflektorów|1
DF032|9227|Obwód zasilania przekaźników +12 V|3
DF033|9229|Obwód zasilania wentylatora chłodnicy|3
DF034|9212|Typ alternatora|2
DF035|9213|Zasilanie sterownika UPC|3
DF036|9220|Obwód zasilania blokady kierownicy|3`,
uch: `
DF001||Wewnętrzna usterka UCH|3
DF002||Blokada kierownicy|3
DF003||Obwód włącznika sprzęgła|2
DF004||Obwód włącznika hamulca|2
DF005||Karta Renault|2
DF006||Czujnik ciśnienia, lewe przednie koło|1
DF007||Czujnik ciśnienia, prawe przednie koło|1
DF008||Czujnik ciśnienia, prawe tylne koło|1
DF009||Czujnik ciśnienia, lewe tylne koło|1
DF010||Obwód sterownika kolumny kierownicy|3
DF011||Obwód czujnika deszczu i światła|1
DF012||Obwód prawych kierunkowskazów|2
DF013||Obwód lewych kierunkowskazów|2
DF014||Obwód czytnika karty|2
DF015||Obwód czujnika optycznego|1
DF016||Powtórzone kody czujników kół, komplet letni|1
DF017||Powtórzone kody czujników kół, komplet zimowy|1
DF018||Niezaprogramowane 4 kody kół, komplet letni|1
DF019||Niezaprogramowane 4 kody kół, komplet zimowy|1
DF020||Obwód przedniej anteny wewnętrznej karty|2
DF021||Obwód tylnej anteny wewnętrznej karty|2
DF022||Obwód środkowej anteny wewnętrznej karty|2
DF073||Obwód blokady dziecięcej, prawe drzwi|2
DF074||Obwód blokady dziecięcej, lewe drzwi|2
DF031||Połączenie szyby sterowanej jednym dotknięciem|1
DF072||Obwód blokady dziecięcej|1
DF075||Obwód zasilania z opóźnionym wyłączeniem|2
DF384||Sterownik UCH|3
DF399||Nieodczytany kod klucza lub karty (immobilizer)|3`,
clim: `
DF001||Sterownik klimatyzacji|2
DF007||Obwód czujnika temperatury w kabinie|1
DF010||Obwód silniczka mieszania powietrza|1
DF012||Obwód silniczka rozdziału powietrza|1
DF021||Obwód silniczka obiegu wewnętrznego|1
DF043||Sieć multipleksowa klimatyzacji|2
DF206||Sterowanie sprężarką klimatyzacji|2
DF364||Klimatyzacja|1
DF365||Sterowanie klimatyzacją|1`,
light: `
DF001|9003|Sterownik reflektorów|2
DF002||Obwód przedniego czujnika wysokości|2
DF003||Obwód tylnego czujnika wysokości|2
DF004||Sygnał prędkości pojazdu|1
DF005||Inicjalizacja sterownika reflektorów|2
DF008|9002|Obwód przedniego czujnika wysokości (ksenon)|2
DF009|9001|Obwód tylnego czujnika wysokości (ksenon)|2
DF010||Obwód silniczka regulacji prawego reflektora|2
DF013||Napięcie zasilania sterownika reflektorów|2
DF014||Konfiguracja sterownika reflektorów|1
DF018|9004|Silniczki regulacji reflektorów (ksenon)|2
DF020||Moduł zasilania ksenonu|2`,
park: `
DF002||Czujnik lewy zewnętrzny|1
DF003||Czujnik lewy wewnętrzny|1
DF004||Czujnik prawy zewnętrzny|1
DF005||Czujnik prawy wewnętrzny|1
DF006||Sygnał dźwiękowy|1
DF007||Napięcie zasilania czujników|1
DF008||Sterownik czujników parkowania|1
DF012||Kontrolka przycisku czujników|1`,
dash: `
DF007||Obwód czujnika poziomu paliwa|1
DF016||Obwód czujnika poziomu oleju|2
DF018||Zestaw wskaźników|2
DF019||Napięcie akumulatora|2`,
auto: `
DF002||Sterownik skrzyni|3
DF003||Zasilanie czujników analogowych|3
DF005||Obwód czujnika ciśnienia oleju|3
DF008||Położenie pośrednie wybieraka|2
DF009||Zabronione położenie wybieraka|2
DF010||Łączność z zegarami|1
DF012||Zasilanie elektrozaworów|3
DF016||Obwód elektrozaworu blokady|3
DF017||Obwód elektrozaworu przepływu przez chłodnicę oleju|2
DF018||Poślizg blokady przekładni hydrokinetycznej|3
DF020||Zużyty olej skrzyni|2
DF036||Obwód elektrozaworu regulacji ciśnienia|3
DF048||Sygnał prędkości pojazdu|2
DF049||Regulacja ciśnienia w skrzyni|3
DF064||Obwód wyświetlacza biegu|1
DF085||Obwód elektrozaworu EVS1|3
DF086||Obwód elektrozaworu EVS2|3
DF087||Obwód elektrozaworu EVS3|3
DF112||Obwód elektrozaworu EVS6|3
DF114||Położenie pedału gazu z sieci|2
DF116||Obroty silnika z sieci|2
DF117||Prędkość lewego tylnego koła z sieci|2
DF118||Prędkość prawego tylnego koła z sieci|2
DF122||Łączność z UCH|2
DF123||Łączność z ABS|2
DF126||Sygnał prędkości turbiny|3
DF129||Dane z ESP|2
DF131||Poślizg w skrzyni|3
DF174||ABS zgłasza usterkę|2
DF175||Prędkość lewego przedniego koła z sieci|2
DF176||Prędkość prawego przedniego koła z sieci|2
DF177||Przegrzanie skrzyni|3
DF023||Obwód czujnika temperatury oleju skrzyni|2
DF024||Obwód czujnika temperatury płynu chłodzącego|2
DF178||Częstotliwość czujników kół|2
DF179||Częstotliwość czujników kół|2
DF243||Błędna prędkość lewego tylnego koła z sieci|2
DF275||Obwód elektrozaworu sprzęgła 3|3
DF277||Elektrozawór sprzęgła 2: prąd wsteczny|3
DF281||Blokada przekładni hydrokinetycznej: prąd wsteczny|3
DF286||Sygnał czujnika wybieraka biegów|3
DF287||Prędkość na wyjściu skrzyni|3
DF291||Bieg 1|3
DF292||Bieg 2|3
DF294||Bieg 4|3
DF295||Bieg 5|3
DF296||Bieg 6|3
DF298||Zmiana biegu|3
DF332||Obwód biegu wstecznego|2
DF378||Bęben wyboru biegów 1: sygnał poza zakresem|3
DF379||Bęben wyboru biegów 2: sygnał poza zakresem|3
DF381||Obwód silnika bębna wyboru biegów 2: niewiarygodny sygnał|3
DF385||Sprzęgło 2: zwarcie do masy|3
DF388||Sprzęgło 1: zwarcie do masy|3
DF390||Czujnik obrotów na wejściu skrzyni 1: zwarcie|3
DF391||Czujnik obrotów na wejściu skrzyni 2: zwarcie|3
DF392||Brak możliwości włączenia biegu 1|3
DF428||Czujnik obrotów na wejściu skrzyni 1: zwarcie do masy|3`,
net: `
|C073|Magistrala komunikacyjna wyłączona|3
|C100|Brak łączności ze sterownikiem wtrysku|3
|C101|Brak łączności ze sterownikiem skrzyni|3
|C121|Brak łączności z ABS|3
|C122|Brak łączności z ESP|3
|C126|Brak łączności z czujnikiem kąta skrętu|3
|C127|Brak łączności z układem kontroli ciśnienia w oponach|1
|C128|Brak łączności z hamulcem postojowym|3
|C129|Brak łączności ze sterownikiem hamulców|3
|C131|Brak łączności ze wspomaganiem|3
|C140|Brak łączności z UCH|3
|C151|Brak łączności z poduszkami|3
|C155|Brak łączności z zegarami|2
|C159|Brak łączności z czujnikami parkowania|1
|C164|Brak łączności z klimatyzacją|1
|C167|Brak łączności z immobilizerem|3
|C181|Brak łączności z regulacją reflektorów|2
|C184|Brak łączności z radiem|1
|C199|Brak łączności z modułem drzwi kierowcy|1
|C200|Brak łączności z modułem drzwi pasażera|1
|C401|Błędne dane z wtrysku|2
|C402|Błędne dane ze skrzyni|2
|C415|Błędne dane z ABS|2
|C416|Błędne dane z ESP|2
|C417|Błędne dane z hamulca postojowego|2
|C420|Błędne dane ze wspomagania|2
|C422|Błędne dane z UCH|2
|C423|Błędne dane z zegarów|2
|C426|Błędne dane z immobilizera|2
|C428|Błędne dane z czujnika kąta skrętu|2`,
media: `
DF001||Sterownik multimediów|1
DF021||Konfiguracja sterownika multimediów|1
DF030||Obwód anteny GPS|1`,
other: `
DF148||Wtrysk: zezwolenie na pracę klimatyzacji|1
DF151||Wtrysk: obwód głównego przekaźnika|3
DF154||Wtrysk: obwód czujnika koła zamachowego|3
DF165||Wtrysk: obwód czujnika pedału gazu|3
DF196||Wtrysk: obwód czujnika pedału, ścieżka 1|3
DF198||Wtrysk: obwód czujnika pedału, ścieżka 2|3
DF221||Wtrysk: sygnał włącznika sprzęgła|1
DF228||Wtrysk: sygnał hamulca|2
DF249||Wtrysk: sterowanie wtryskiwaczami|3
DF250||Obroty silnika z sieci|2
DF252||Koło pośrednie, prawe tylne|2
DF253||Koło pośrednie, lewe tylne|2
DF261||Przekaźnik pompy paliwa|3
DF262||Prędkość pojazdu z sieci|2
DF263||Brak danych z sieci|2
DF289||Przekazywanie danych sterownika do sieci|2
DF290||Przekazywanie danych ABS do sieci|2
DF312||Wtrysk: żądana prędkość|1
DF313||Niezgodny sygnał czujnika ciśnienia|2
DF320||Włącznik hamulca 2|2
DF333||Wtrysk: łączność ze skrzynią automatyczną|2
DF350||Obwód czujnika pedału hamulca|2
DF404||Łączność ze skrzynią automatyczną lub zautomatyzowaną|2
DF410||Wtrysk: łączność z zegarami|2
DF421||Niskie napięcie akumulatora 12 V|2
DF502||Wtrysk: przycisk tempomatu lub ogranicznika|1
DF623||Wtrysk: sygnał zwarcia styku hamulca|2
DF624||Wtrysk: łączność z UPC|3
DF650||Wtrysk: sygnał położenia pedału gazu|3
DF884||Wtrysk: przekaźnik dodatkowej pompy benzyny (Flex Fuel)|1
DF894||Wtrysk: elektrozawór dodatkowego układu benzyny (Flex Fuel)|1`,
};
// Cztery znaki po „DTC” to ten sam kod co w zwykłym czytniku: 0190 = P0190, 50C6 = C10C6, 9080 = B1080, C140 = U0140
export const std = x => { const n = parseInt(x[0], 16); return 'PCBU'[n >> 2] + (n & 3) + x.slice(1); };
export const RENAULT = Object.entries(RAW).flatMap(([mod, t]) => t.trim().split('\n').map(l => { const [df, d, name, sev] = l.split('|'), dtc = d ? d.split(',') : []; return { code: df || 'DTC' + dtc[0], df, dtc, std: dtc.map(std), mod, name, sev: +sev }; }));
// Dwa ostatnie znaki długiego kodu DTC: rodzaj usterki
const KIND = { '01': 'usterka elektryczna', '02': 'nieprawidłowy sygnał', '04': 'usterka wewnątrz układu', 11: 'zwarcie do masy', 12: 'zwarcie do plusa', 13: 'przerwa w obwodzie', 14: 'zwarcie do masy albo przerwa', 15: 'zwarcie do plusa albo przerwa', 16: 'napięcie za niskie', 17: 'napięcie za wysokie', 19: 'prąd za duży', '1C': 'napięcie poza zakresem', '1F': 'usterka przerywana', 23: 'sygnał stale niski', 24: 'sygnał stale wysoki', 29: 'niewiarygodny sygnał', 31: 'brak sygnału', 44: 'usterka pamięci danych', 45: 'usterka pamięci programu', 46: 'usterka pamięci kalibracji', 49: 'wewnętrzna usterka elektroniki', '4B': 'przegrzanie', 54: 'brak kalibracji', 55: 'brak konfiguracji', 62: 'porównanie sygnałów się nie zgadza', 64: 'niewiarygodny sygnał', 68: 'informacja o zdarzeniu', 71: 'element wykonawczy zablokowany', 72: 'element zablokowany w pozycji otwartej', 73: 'element zablokowany w pozycji zamkniętej', 81: 'błędne dane z sieci', 82: 'błąd licznika wiadomości z sieci', 83: 'błąd sumy kontrolnej danych', 86: 'nieprawidłowy sygnał z sieci', 87: 'brak wiadomości z sieci', 88: 'sieć wyłączona', 92: 'nieprawidłowe działanie', 96: 'wewnętrzna usterka elementu', 98: 'przegrzanie elementu' };
// Rozkłada kod w dowolnym zapisie: DTC50C649, 50C649, DTC50C6, C10C6-49, C10C6
export function parse(c) {
  let m; if (/^DF\d/.test(c)) return { std: '', kind: '' };
  if ((m = /^DTC([0-9A-F]{4})([0-9A-F]{2})?$/.exec(c) || /^([0-9A-F]{4})([0-9A-F]{2})$/.exec(c))) return { std: std(m[1]), kind: KIND[m[2]] || '', full: m[2] || '' };
  if ((m = /^([PCBU][0-3][0-9A-F]{3})([0-9A-F]{2})?$/.exec(c))) return { std: m[1], kind: KIND[m[2]] || '', full: m[2] || '' };
  return { std: '', kind: '' };
}
const OBD = new Map(CODES.map(c => [c.code, c]));
export const base = s => OBD.get(s);
const HINT = [
  [/Brak łączności|Brak danych|Łączność|Sieć|sieci|Błędne dane|Magistrala|Błędny sygnał/, ['słaby akumulator lub niskie napięcie przy rozruchu', 'zasilanie i bezpiecznik modułu, którego dotyczy kod', 'wtyczki i przewody sieci CAN', 'często znika po usunięciu usterki w innym module']],
  [/^Czujnik ciśnienia, /, ['bateria w czujniku koła', 'konfiguracja czujników w programie CLIP', 'uszkodzony czujnik']],
  [/kody? kół|kody czujników|kody wtrysk|Niezaprogram|Powtórzone|[Kk]onfigur|Inicjalizacja|Typ alternatora/, ['konfiguracja lub nauka w programie CLIP', 'niedawna wymiana części lub modułu']],
  [/prędkości, |Pierścień|prędkości kół/, ['brud lub opiłki na czujniku', 'uszkodzony pierścień w łożysku koła', 'przetarty przewód czujnika', 'różny rozmiar lub zużycie opon']],
  [/sprzęgła/, ['włącznik lub czujnik przy pedale', 'wtyczka przy pedale', 'regulacja położenia']],
  [/czujnika (wysokości|deszczu|optycznego)|Czujnik optyczny/, ['wtyczka i przewody czujnika', 'uszkodzone mocowanie lub cięgno', 'sam czujnik']],
  [/(lewy|prawy) (ze|we)wnętrzny/, ['brud, lód lub lakier na czujniku', 'wtyczka w zderzaku', 'sam czujnik']],
  [/regulacji (prawego )?reflektor/, ['wtyczka silniczka', 'zacięty mechanizm', 'sam silniczek']],
  [/światł|świateł|kierunkowskaz|Ksenon|ksenon/, ['żarówka lub palnik', 'styk w oprawce i masa lampy', 'bezpiecznik', 'przewody']],
  [/[Aa]lternator|ładowania/, ['napięcie ładowania', 'pasek osprzętu', 'przewody i wtyczka alternatora', 'stan akumulatora']],
  [/[Kk]arty|Karta|[Aa]nten/, ['bateria w karcie', 'druga karta dla porównania', 'wtyczka anteny lub czytnika']],
  [/filtr/i, ['różnica ciśnień i zapełnienie filtra w CLIP', 'czujnik i jego przewody', 'częste krótkie trasy']],
  [/[Zz]asilani|[Nn]apięcie/, ['stan akumulatora i klem', 'bezpiecznik i przekaźnik', 'masa modułu', 'przewody zasilania']],
  [/silniczk|Silniczk|silnika wspom|Silnik wspom|wycieraczek|sprężark|wentylator/, ['bezpiecznik lub przekaźnik', 'wtyczka', 'zacięty mechanizm', 'zużyty silnik']],
  [/^Sterownik|usterka|Pamięć|UPC|Zestaw/, ['zasilanie i masa modułu', 'skasuj kod i zobacz, czy wraca', 'wilgoć w module lub wtyczce', 'usterka samego modułu']],
  [/./, ['wtyczka i przewody', 'element, którego dotyczy kod', 'skasuj kod i zobacz, czy wraca']],
];
const AIRBAG = ['wtyczki pod fotelami i przewody', 'taśma pod kierownicą (przy poduszce kierowcy)', 'nie mierz ani nie rozłączaj tych obwodów samodzielnie: zleć to warsztatowi'];
export const hints = r => r.mod === 'bag' ? AIRBAG : r.std.map(base).find(c => c)?.why || HINT.find(([re]) => re.test(r.name))[1];
