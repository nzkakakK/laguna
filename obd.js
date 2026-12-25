// Ogólne kody OBD-II zapisane seriami. Wiersz: pierwszy numer | końcówki kolejnych kodów | czego dotyczą | pilność | grupa przyczyn
// Końcówki: o obwód, r zakres lub działanie, l za niski sygnał, h za wysoki, i przerywany, n brak sygnału, b przerwa, s zwarcie, e elektryka, k zacięcie, f usterka, . sama nazwa, _ pomiń
const END = { o: 'usterka obwodu', r: 'zakres lub działanie', l: 'sygnał za niski', h: 'sygnał za wysoki', i: 'sygnał przerywany', n: 'brak sygnału', b: 'przerwa w obwodzie', s: 'zwarcie w obwodzie', e: 'usterka elektryczna', k: 'zacięcie', f: 'usterka' };
const WHY = {
  c: 'wtyczka i przewody czujnika;sam czujnik;zasilanie i masa czujnika', v: 'wtyczka i przewody elektrozaworu;sam elektrozawór;zabrudzenie lub zacięcie', m: 'bezpiecznik i przekaźnik;wtyczka i przewody;sam element wykonawczy',
  e: 'napięcie akumulatora;zasilanie i masa sterownika;skasuj kod i zobacz, czy wraca;usterka sterownika', l: 'grzałka lub sonda lambda;bezpiecznik;przewody przy wydechu;nieszczelny wydech', t: 'poziom i stan oleju silnikowego;elektrozawór zmiennych faz;ustawienie rozrządu',
  w: 'wtyczka i przewody wtryskiwacza;sam wtryskiwacz;sterownik', z: 'wtryskiwacz;kompresja;przy benzynie cewka i świeca', d: 'nieszczelny dolot;przewody podciśnienia;elektrozawór sterowania turbiną;turbosprężarka', a: 'poziom i stan oleju skrzyni;wtyczka i wiązka skrzyni;elektrozawory lub sterownik skrzyni',
  k: 'katalizator;sonda lambda;nieszczelny wydech', g: 'nieszczelny układ par paliwa;korek wlewu;elektrozawór pochłaniacza', p: 'włącznik przy pedale;wtyczka;regulacja', s: 'świeca żarowa;sterownik świec;przewody i bezpiecznik', u: 'słaby akumulator;zasilanie i bezpiecznik modułu;przewody i wtyczki sieci CAN;często znika po usunięciu usterki w innym module', x: 'przewody i wtyczki sieci CAN;woda w instalacji;moduł, który zakłóca sieć', q: 'konfiguracja sterownika w programie CLIP;niedawna wymiana modułu;zgodność oprogramowania', b: 'filtr paliwa;pompa i regulator;przewody i nieszczelności', j: 'przekaźnik;wtyczka i przewody;sterowanie',
};
const P = `
0000|.|Brak zapisanych usterek|1|e
0001|brlh|Regulator ilości paliwa|2|b
0005|blh|Elektrozawór odcięcia paliwa|3|v
0008|..|Położenie rozrządu względem wału|3|t
0012|.|Wałek dolotowy: faza zbyt późna (rząd 1)|2|t
0013|o|Sterowanie wałkiem wydechowym (rząd 1)|2|t
0015|.|Wałek wydechowy: faza zbyt późna (rząd 1)|2|t
0017|.|Wał korbowy i wałek rozrządu: brak zgodności (rząd 1, czujnik B)|3|t
0018|.|Wał korbowy i wałek rozrządu: brak zgodności (rząd 2, czujnik A)|3|t
0019|.|Wał korbowy i wałek rozrządu: brak zgodności (rząd 2, czujnik B)|3|t
0020|o|Sterowanie wałkiem dolotowym (rząd 2)|2|t
0021|.|Wałek dolotowy: faza zbyt wczesna (rząd 2)|2|t
0022|.|Wałek dolotowy: faza zbyt późna (rząd 2)|2|t
0023|o|Sterowanie wałkiem wydechowym (rząd 2)|2|t
0024|.|Wałek wydechowy: faza zbyt wczesna (rząd 2)|2|t
0025|.|Wałek wydechowy: faza zbyt późna (rząd 2)|2|t
0026|r|Elektrozawór sterowania zaworami dolotowymi (rząd 1)|2|t
0027|r|Elektrozawór sterowania zaworami wydechowymi (rząd 1)|2|t
0028|r|Elektrozawór sterowania zaworami dolotowymi (rząd 2)|2|t
0029|r|Elektrozawór sterowania zaworami wydechowymi (rząd 2)|2|t
0030|olh|Grzałka sondy lambda 1 (rząd 1)|2|l
0033|olh|Zawór upustowy turbosprężarki|2|d
0036|olh|Grzałka sondy lambda 2 (rząd 1)|1|l
0039|r|Zawór obejściowy turbosprężarki|2|d
0040|.|Zamienione sygnały sond lambda 1 między rzędami|1|l
0041|.|Zamienione sygnały sond lambda 2 między rzędami|1|l
0042|olh|Grzałka sondy lambda 3 (rząd 1)|1|l
0045|orlh|Sterowanie ciśnieniem doładowania|2|d
0049|.|Zbyt wysokie obroty turbosprężarki|3|d
0050|olh|Grzałka sondy lambda 1 (rząd 2)|2|l
0053|.|Rezystancja grzałki sondy lambda 1 (rząd 1)|2|l
0054|.|Rezystancja grzałki sondy lambda 2 (rząd 1)|1|l
0055|.|Rezystancja grzałki sondy lambda 3 (rząd 1)|1|l
0056|olh|Grzałka sondy lambda 2 (rząd 2)|1|l
0059|.|Rezystancja grzałki sondy lambda 1 (rząd 2)|2|l
0060|.|Rezystancja grzałki sondy lambda 2 (rząd 2)|1|l
0061|.|Rezystancja grzałki sondy lambda 3 (rząd 2)|1|l
0062|olh|Grzałka sondy lambda 3 (rząd 2)|1|l
0065|rlh|Wtryskiwacz wspomagany powietrzem|2|w
0068|.|Ciśnienie w dolocie, przepływomierz i przepustnica: niezgodne dane|2|c
0070|orlhi|Czujnik temperatury zewnętrznej|1|c
0075|olh|Elektrozawór zaworów dolotowych (rząd 1)|2|t
0078|olh|Elektrozawór zaworów wydechowych (rząd 1)|2|t
0081|olh|Elektrozawór zaworów dolotowych (rząd 2)|2|t
0084|olh|Elektrozawór zaworów wydechowych (rząd 2)|2|t
0091|lh|Regulator ciśnienia paliwa|2|b
0094|.|Mały wyciek w układzie paliwowym|3|b
0095|orlhi|Czujnik temperatury dolotu 2|1|c
0100|orlhi|Przepływomierz powietrza|2|c
0105|orlhi|Czujnik ciśnienia w kolektorze|2|c
0110|orlhi|Czujnik temperatury powietrza w dolocie|1|c
0115|orlhi|Czujnik temperatury płynu chłodzącego|2|c
0120|orlhi|Czujnik położenia przepustnicy lub pedału gazu A|3|c
0125|.|Za niska temperatura płynu do regulacji mieszanki|1|c
0126|.|Za niska temperatura płynu do stabilnej pracy|1|c
0127|.|Za wysoka temperatura powietrza w dolocie|2|d
0129|.|Za niskie ciśnienie atmosferyczne|1|c
0130|olh.no|Sonda lambda 1 (rząd 1)|2|l
0136|olh.no|Sonda lambda 2 (rząd 1)|1|l
0142|olh.no|Sonda lambda 3 (rząd 1)|1|l
0148|.|Błąd dawkowania paliwa|3|b
0149|.|Błąd kąta wtrysku paliwa|3|b
0150|olh.no|Sonda lambda 1 (rząd 2)|2|l
0156|olh.no|Sonda lambda 2 (rząd 2)|1|l
0162|olh.no|Sonda lambda 3 (rząd 2)|1|l
0169|.|Niewłaściwy skład paliwa|2|b
0173|.|Korekta paliwa (rząd 2)|2|b
0174|.|Mieszanka za uboga (rząd 2)|2|b
0175|.|Mieszanka za bogata (rząd 2)|2|b
0176|orlh|Czujnik składu paliwa|1|c
0180|orlhi|Czujnik temperatury paliwa A|1|c
0185|orlhi|Czujnik temperatury paliwa B|1|c
0190|orlhi|Czujnik ciśnienia w szynie paliwa|3|c
0195|orlhi|Czujnik temperatury oleju silnikowego|2|c
0207|o|Wtryskiwacz cylindra 7|3|w
0208|o|Wtryskiwacz cylindra 8|3|w
0209|o|Wtryskiwacz cylindra 9|3|w
0210|o|Wtryskiwacz cylindra 10|3|w
0211|o|Wtryskiwacz cylindra 11|3|w
0212|o|Wtryskiwacz cylindra 12|3|w
0213|o|Wtryskiwacz zimnego rozruchu 1|2|w
0214|o|Wtryskiwacz zimnego rozruchu 2|2|w
0215|o|Elektrozawór odcięcia paliwa|3|v
0216|o|Sterowanie kątem wtrysku|3|b
0218|.|Przegrzanie skrzyni biegów|3|a
0220|orlhi|Czujnik położenia przepustnicy lub pedału gazu B|3|c
0225|orlhi|Czujnik położenia przepustnicy lub pedału gazu C|3|c
0230|olhi|Obwód pompy paliwa|3|m
0235|orlh|Czujnik ciśnienia doładowania A|2|c
0239|orlh|Czujnik ciśnienia doładowania B|2|c
0243|orlh|Elektrozawór sterowania turbiną A|2|d
0247|orlh|Elektrozawór sterowania turbiną B|2|d
0251|orlhi|Sterowanie dawką pompy wtryskowej A|3|b
0256|orlhi|Sterowanie dawką pompy wtryskowej B|3|b
${[...Array(12)].map((_, i) => `0${261 + 3 * i}|lh.|Wtryskiwacz cylindra ${i + 1}|3|w`).join('\n')}
0297|.|Przekroczona prędkość pojazdu|1|c
0298|.|Za wysoka temperatura oleju silnikowego|3|e
0307|.|Wypadanie spalania w cylindrze 7|3|z
0308|.|Wypadanie spalania w cylindrze 8|3|z
0309|.|Wypadanie spalania w cylindrze 9|3|z
0310|.|Wypadanie spalania w cylindrze 10|3|z
0311|.|Wypadanie spalania w cylindrze 11|3|z
0312|.|Wypadanie spalania w cylindrze 12|3|z
0314|.|Wypadanie spalania w jednym cylindrze, nie wiadomo w którym|3|z
0315|.|Nie wykonano nauki położenia wału korbowego|1|q
0316|.|Wypadanie spalania tuż po rozruchu|2|z
0317|.|Brak układu wykrywania nierównej drogi|1|q
0318|o|Czujnik nierównej drogi A|1|c
0319|o|Czujnik nierównej drogi B|1|c
0320|orni|Czujnik obrotów silnika|3|c
0324|.|Błąd układu wykrywania spalania stukowego|2|c
0325|orlhi|Czujnik spalania stukowego 1|2|c
0330|orlhi|Czujnik spalania stukowego 2|2|c
0335|orlhi|Czujnik położenia wału A|3|c
0340|orlhi|Czujnik wałka rozrządu A (rząd 1)|3|c
0345|orlhi|Czujnik wałka rozrządu A (rząd 2)|3|c
0350|o|Cewka zapłonowa|3|m
${'EFGHIJKL'.split('').map((l, i) => `0${355 + i}|o|Cewka zapłonowa ${l}|3|m`).join('\n')}
0363|.|Wypadanie spalania: odcięte paliwo|3|z
0365|orlhi|Czujnik wałka rozrządu B (rząd 1)|3|c
0370|o..in|Sygnał odniesienia rozrządu A|3|c
0375|o..in|Sygnał odniesienia rozrządu B|3|c
0382|o|Świece żarowe, obwód B|2|s
0383|o|Kontrolka świec żarowych|1|s
0385|orlhi|Czujnik położenia wału B|3|c
0390|orlhi|Czujnik wałka rozrządu B (rząd 2)|3|c
0405|lh|Czujnik położenia EGR A|2|c
0407|lh|Czujnik położenia EGR B|2|c
0410|f|Układ powietrza wtórnego|2|v
0411|.|Układ powietrza wtórnego: niewłaściwy przepływ|2|v
0412|obs|Elektrozawór powietrza wtórnego A|2|v
0415|obs|Elektrozawór powietrza wtórnego B|2|v
0418|o|Przekaźnik pompy powietrza wtórnego A|2|j
0419|o|Przekaźnik pompy powietrza wtórnego B|2|j
0421|.|Katalizator wstępny: niska sprawność (rząd 1)|2|k
0422|.|Katalizator główny: niska sprawność (rząd 1)|2|k
0423|.|Podgrzewany katalizator: niska sprawność (rząd 1)|2|k
0424|.|Podgrzewany katalizator: za niska temperatura (rząd 1)|2|k
0425|orlh|Czujnik temperatury katalizatora (rząd 1)|2|c
0429|o|Grzałka katalizatora (rząd 1)|1|k
0431|.|Katalizator wstępny: niska sprawność (rząd 2)|2|k
0432|.|Katalizator główny: niska sprawność (rząd 2)|2|k
0433|.|Podgrzewany katalizator: niska sprawność (rząd 2)|2|k
0434|.|Podgrzewany katalizator: za niska temperatura (rząd 2)|2|k
0435|orlh|Czujnik temperatury katalizatora (rząd 2)|2|c
0439|o|Grzałka katalizatora (rząd 2)|1|k
0442|.|Układ par paliwa: mała nieszczelność|1|g
0443|obs|Elektrozawór pochłaniacza par paliwa|1|g
0446|obs|Odpowietrzanie układu par paliwa|1|g
0449|o|Zawór odpowietrzania układu par paliwa|1|g
0450|orlhi|Czujnik ciśnienia par paliwa|1|g
0455|.|Układ par paliwa: duża nieszczelność|2|g
0456|.|Układ par paliwa: bardzo mała nieszczelność|1|g
0457|.|Układ par paliwa: nieszczelny lub odkręcony korek|1|g
0458|lh|Elektrozawór pochłaniacza par paliwa|1|g
0460|orlhi|Czujnik poziomu paliwa|1|c
0465|orlhi|Czujnik przepływu par paliwa|1|c
0470|orlhi|Czujnik ciśnienia spalin|2|c
0475|orlhi|Zawór ciśnienia spalin|2|v
0482|o|Wentylator chłodnicy 3|2|m
0483|r|Wentylator chłodnicy|2|m
0484|.|Wentylator chłodnicy: za duży prąd|3|m
0485|.|Wentylator chłodnicy: zasilanie lub masa|3|m
0486|o|Czujnik położenia EGR B|2|c
0489|lh|Sterowanie EGR|2|v
0491|.|Układ powietrza wtórnego: za mały przepływ (rząd 1)|2|v
0492|.|Układ powietrza wtórnego: za mały przepływ (rząd 2)|2|v
0493|.|Za wysokie obroty wentylatora chłodnicy|2|m
0494|.|Za niskie obroty wentylatora chłodnicy|3|m
0495|.|Wysokie obroty wentylatora chłodnicy|2|m
0496|.|Układ par paliwa: za duży przepływ|1|g
0497|.|Układ par paliwa: za mały przepływ|1|g
0498|lh|Odpowietrzanie układu par paliwa|1|g
0500|orlh|Czujnik prędkości pojazdu A|2|c
0508|lh|Regulacja biegu jałowego|2|v
0510|o|Styk zamkniętej przepustnicy|2|c
0511|o|Regulacja biegu jałowego|2|v
0512|o|Sterowanie rozrusznikiem|3|m
0513|.|Nieprawidłowy klucz immobilizera|3|q
0514|rolh|Czujnik temperatury akumulatora|1|c
0518|i|Regulacja biegu jałowego|2|v
0519|r|Regulacja biegu jałowego|2|v
0520|orlhi|Czujnik ciśnienia oleju silnikowego|3|c
0525|r|Sterowanie tempomatem|1|m
0526|orni|Czujnik obrotów wentylatora chłodnicy|2|c
0530|orlh|Czujnik ciśnienia czynnika klimatyzacji|1|c
0534|.|Ubytek czynnika klimatyzacji|2|c
0535|orlhi|Czujnik temperatury parownika klimatyzacji|1|c
0540|olhb|Podgrzewacz powietrza w dolocie A|1|m
0544|olh|Czujnik temperatury spalin (rząd 1, czujnik 1)|2|c
0547|olh|Czujnik temperatury spalin (rząd 2, czujnik 1)|2|c
0550|orlhi|Czujnik ciśnienia wspomagania kierownicy|2|c
0555|orlhi|Czujnik podciśnienia wspomagania hamulców|3|c
0560|.r|Napięcie instalacji|2|e
0564|o|Przełącznik tempomatu, wejście A|1|p
0565|f|Tempomat, sygnał włączenia|1|p
0566|f|Tempomat, sygnał wyłączenia|1|p
0567|f|Tempomat, sygnał wznowienia|1|p
0568|f|Tempomat, sygnał ustawienia prędkości|1|p
0569|f|Tempomat, sygnał zwalniania|1|p
0570|f|Tempomat, sygnał przyspieszania|1|p
0571|olh|Włącznik hamulca A|2|p
0574|.|Tempomat: za wysoka prędkość|1|p
0575|olh|Wejście tempomatu|1|p
0578|krlh|Przełącznik tempomatu, wejście A|1|p
0582|blh|Sterowanie podciśnieniem tempomatu|1|v
0585|.|Przełącznik tempomatu: niezgodne sygnały A i B|1|p
0586|blh|Sterowanie odpowietrzaniem tempomatu|1|v
0589|okrlh|Przełącznik tempomatu, wejście B|1|p
0594|blh|Element wykonawczy tempomatu|1|m
0597|blh|Podgrzewanie termostatu|2|m
0602|.|Sterownik silnika: błąd programowania|3|q
0603|.|Sterownik silnika: błąd pamięci podtrzymywanej|2|e
0604|.|Sterownik silnika: błąd pamięci RAM|3|e
0605|.|Sterownik silnika: błąd pamięci ROM|3|e
0607|.|Sterownik silnika: nieprawidłowe działanie|3|e
0608|.|Sterownik silnika: wyjście A czujnika prędkości|2|e
0609|.|Sterownik silnika: wyjście B czujnika prędkości|2|e
0610|.|Sterownik silnika: błąd konfiguracji wyposażenia|2|q
0612|o|Przekaźnik sterowania wtryskiwaczami|3|j
0613|.|Sterownik skrzyni: błąd procesora|3|e
0614|.|Niezgodne sterowniki silnika i skrzyni|3|q
0615|olh|Przekaźnik rozrusznika|3|j
0618|.|Sterownik paliwa alternatywnego: błąd pamięci podtrzymywanej|2|e
0619|.|Sterownik paliwa alternatywnego: błąd pamięci RAM lub ROM|2|e
0620|o|Sterowanie alternatorem|3|m
0621|o|Alternator, kontrolka L|2|m
0622|o|Alternator, sygnał wzbudzenia F|2|m
0623|o|Kontrolka ładowania|2|m
0624|o|Kontrolka korka wlewu paliwa|1|m
0625|lh|Wzbudzenie alternatora|3|m
0627|olh|Sterowanie pompą paliwa A|3|m
0630|.|Sterownik silnika: brak numeru VIN lub numer niezgodny|2|q
0631|.|Sterownik skrzyni: brak numeru VIN lub numer niezgodny|2|q
0632|.|Niezaprogramowany stan licznika|1|q
0633|.|Niezaprogramowany klucz immobilizera|3|q
0634|.|Za wysoka temperatura wewnątrz sterownika|3|e
0635|olh|Sterowanie wspomaganiem kierownicy|3|m
0638|r|Sterowanie przepustnicą (rząd 1)|3|m
0639|r|Sterowanie przepustnicą (rząd 2)|3|m
0640|o|Podgrzewacz powietrza w dolocie|1|m
0641|blh|Napięcie zasilania czujników A|3|e
0644|o|Łączność z wyświetlaczem kierowcy|2|u
0645|olh|Przekaźnik sprzęgła sprężarki klimatyzacji|1|j
0648|o|Kontrolka immobilizera|1|m
0649|o|Kontrolka tempomatu|1|m
0650|o|Kontrolka silnika|1|m
0651|blh|Napięcie zasilania czujników B|3|e
0654|o|Wyjście sygnału obrotów silnika|2|e
0655|o|Wyjście kontrolki przegrzania silnika|2|e
0656|o|Wyjście sygnału poziomu paliwa|1|e
0657|blh|Napięcie zasilania elementów wykonawczych|3|e
0660|blh|Elektrozawór kolektora dolotowego (rząd 1)|2|v
0663|blh|Elektrozawór kolektora dolotowego (rząd 2)|2|v
0666|orlh|Czujnik temperatury wewnątrz sterownika|2|e
${[...Array(8)].map((_, i) => `0${675 + i}|o|Świeca żarowa cylindra ${i + 5}|2|s`).join('\n')}
0684|r|Łączność ze sterownikiem świec żarowych|2|s
0685|blh|Przekaźnik zasilania sterownika silnika|3|j
0688|b|Kontrola napięcia przekaźnika sterownika|3|j
0689|lh|Kontrola napięcia przekaźnika sterownika|3|j
0691|lh|Wentylator chłodnicy 1|3|m
0693|lh|Wentylator chłodnicy 2|3|m
0695|lh|Wentylator chłodnicy 3|3|m
0697|blh|Napięcie zasilania czujników C|3|e
0701|r|Sterowanie skrzynią biegów|3|a
0702|e|Sterowanie skrzynią biegów|3|a
0703|o|Włącznik hamulca lub sprzęgła hydrokinetycznego B|2|p
0704|o|Włącznik sprzęgła|1|p
0705|orlhi|Czujnik położenia wybieraka biegów|3|a
0710|orlhi|Czujnik temperatury oleju skrzyni|2|a
0715|orni|Czujnik obrotów turbiny skrzyni|3|a
0719|l|Włącznik hamulca B|2|p
0720|orni|Czujnik prędkości na wyjściu skrzyni|3|a
0724|h|Włącznik hamulca B|2|p
0725|orni|Wejście sygnału obrotów silnika|3|a
0729|.|Niewłaściwe przełożenie biegu 6|3|a
0731|.|Niewłaściwe przełożenie biegu 1|3|a
0732|.|Niewłaściwe przełożenie biegu 2|3|a
0733|.|Niewłaściwe przełożenie biegu 3|3|a
0734|.|Niewłaściwe przełożenie biegu 4|3|a
0735|.|Niewłaściwe przełożenie biegu 5|3|a
0736|.|Niewłaściwe przełożenie biegu wstecznego|3|a
0737|olh|Wyjście obrotów silnika ze sterownika skrzyni|2|a
0740|orkei|Sprzęgło przekładni hydrokinetycznej|3|a
0745|orkei|Elektrozawór ciśnienia A|3|a
${'ABCDE'.split('').map((l, i) => `0${750 + 5 * i}|orkei|Elektrozawór zmiany biegów ${l}|3|a`).join('\n')}
0775|orkei|Elektrozawór ciśnienia B|3|a
0780|f|Zmiana biegów|3|a
0781|f|Zmiana biegu 1–2|3|a
0782|f|Zmiana biegu 2–3|3|a
0783|f|Zmiana biegu 3–4|3|a
0784|f|Zmiana biegu 4–5|3|a
0785|orlhi|Elektrozawór synchronizacji zmiany biegów|3|a
0790|o|Przełącznik trybu skrzyni|1|a
0791|orni|Czujnik obrotów wałka pośredniego|3|a
0795|orkei|Elektrozawór ciśnienia C|3|a
0800|f|Sterowanie skrzynią rozdzielczą, żądanie kontrolki|2|a
0801|o|Blokada biegu wstecznego|2|a
0802|b|Kontrolka skrzyni biegów|1|a
0803|o|Elektrozawór pomijania biegów 1–4|2|a
0804|o|Kontrolka pomijania biegów 1–4|1|a
0805|orlhi|Czujnik położenia sprzęgła|2|p
0810|.|Błąd regulacji położenia sprzęgła|2|a
0811|.|Nadmierny poślizg sprzęgła|3|a
0812|o|Wejście biegu wstecznego|2|a
0813|o|Wyjście biegu wstecznego|2|a
0814|o|Wyświetlacz położenia wybieraka|1|a
0815|o|Przełącznik zmiany biegu w górę|1|a
0816|o|Przełącznik zmiany biegu w dół|1|a
0817|o|Blokada rozrusznika|3|a
0818|o|Czujnik rozłączenia napędu|2|a
0819|.|Przełączniki zmiany biegów niezgodne z wybierakiem|2|a
0820|o|Czujnik położenia dźwigni X i Y|2|a
0821|o|Czujnik położenia dźwigni X|2|a
0822|o|Czujnik położenia dźwigni Y|2|a
0823|i|Czujnik położenia dźwigni X|2|a
0824|i|Czujnik położenia dźwigni Y|2|a
0825|o|Przełącznik sekwencyjny biegów|1|a
0826|olh|Wejście przełącznika biegów góra i dół|1|a
0829|f|Zmiana biegu 5–6|3|a
0830|olh|Włącznik sprzęgła A|1|p
0833|olh|Włącznik sprzęgła B|1|p
0836|orlh|Przełącznik napędu 4x4|2|a
0840|orlhi|Czujnik ciśnienia oleju skrzyni A|3|a
0845|orlhi|Czujnik ciśnienia oleju skrzyni B|3|a
0850|olh|Wejście położenia P i N|2|a
0853|olh|Wejście położenia D|2|a
0856|orlh|Sygnał kontroli trakcji|2|u
0860|olh|Łączność z modułem zmiany biegów|3|a
0863|orlh|Łączność ze sterownikiem skrzyni|3|u
0867|.|Ciśnienie oleju skrzyni|3|a
0868|.|Za niskie ciśnienie oleju skrzyni|3|a
0869|.|Za wysokie ciśnienie oleju skrzyni|3|a
0870|orlhi|Czujnik ciśnienia oleju skrzyni C|3|a
0875|orlhi|Czujnik ciśnienia oleju skrzyni D|3|a
0880|frlhi|Zasilanie sterownika skrzyni|3|e
0885|blh|Przekaźnik zasilania sterownika skrzyni|3|j
0888|orlhi|Kontrola przekaźnika sterownika skrzyni|3|j
0893|.|Włączone kilka biegów jednocześnie|3|a
0894|.|Poślizg elementów skrzyni|3|a
0895|.|Za krótki czas zmiany biegu|2|a
0896|.|Za długi czas zmiany biegu|2|a
0897|.|Zużyty olej skrzyni|2|a
0898|lh|Żądanie kontrolki skrzyni|1|a
0900|brlh|Element wykonawczy sprzęgła|3|a
0904|orlhi|Wybór ścieżki biegów|3|a
0909|.|Błąd wyboru ścieżki biegów|3|a
0910|brlh|Element wykonawczy wyboru ścieżki biegów|3|a
0914|orlhi|Położenie zmiany biegów|3|a
0919|.|Błąd regulacji położenia zmiany biegów|3|a
0920|brlh|Element wykonawczy włączania biegów do przodu|3|a
0924|brlh|Element wykonawczy włączania biegu wstecznego|3|a
0928|brlh|Elektrozawór blokady wybieraka|2|a
0932|orlhi|Czujnik ciśnienia hydraulicznego skrzyni|3|a
0937|orlhi|Czujnik temperatury płynu hydraulicznego skrzyni|2|a
0942|f|Moduł ciśnienia hydraulicznego|3|a
0943|.|Moduł ciśnienia hydraulicznego: za krótki cykl pracy|3|a
0944|.|Moduł ciśnienia hydraulicznego: spadek ciśnienia|3|a
0945|brlh|Przekaźnik pompy hydraulicznej|3|j
0949|.|Nie wykonano nauki zautomatyzowanej skrzyni|2|q
0950|orlhi|Ręczne sterowanie zmianą biegów|2|a
0955|orlhi|Tryb zautomatyzowanej zmiany biegów|2|a
0960|brlh|Sterowanie elektrozaworem ciśnienia A|3|a
0964|brlh|Sterowanie elektrozaworem ciśnienia B|3|a
0968|brlh|Sterowanie elektrozaworem ciśnienia C|3|a
${'ABCDE'.split('').map((l, i) => `0${972 + 3 * i}|rlh|Sterowanie elektrozaworem zmiany biegów ${l}|3|a`).join('\n')}
0987|orlhi|Czujnik ciśnienia oleju skrzyni E|3|a
0992|orlhi|Czujnik ciśnienia oleju skrzyni F|3|a
0997|rlh|Sterowanie elektrozaworem zmiany biegów F|3|a
2100|brlh|Silnik przepustnicy|3|m
2120|orlhi|Czujnik pedału gazu lub przepustnicy D|3|c
2125|orlhi|Czujnik pedału gazu lub przepustnicy E|3|c
2146|blh|Zasilanie wtryskiwaczy, grupa A|3|w
2149|blh|Zasilanie wtryskiwaczy, grupa B|3|w
2226|orlhi|Czujnik ciśnienia atmosferycznego|2|c
`;
const out = new Map(), add = (code, name, sev, why) => out.has(code) || out.set(code, { code, name, sev, why: why.split(';') });
for (const l of P.trim().split('\n')) {
  const [start, pat, name, sev, g] = l.split('|');
  [...pat].forEach((k, i) => {
    const code = 'P' + String(+start + i).padStart(4, '0'); let n = k === '.' ? name : `${name}: ${END[k]}`;
    if (/^Sonda lambda/.test(name)) n = k === '.' ? `${name}: wolna reakcja` : i === 5 ? `Grzałka: ${name.toLowerCase()}: usterka obwodu`.replace('Grzałka: sonda', 'Grzałka sondy') : n;
    if (/^Sygnał odniesienia/.test(name) && k === '.') n = `${name}: ${i === 1 ? 'za dużo' : 'za mało'} impulsów`;
    if (/^Wtryskiwacz cylindra/.test(name) && k === '.') n = name.replace('Wtryskiwacz', 'Korekta dawki wtrysku') + ': poza zakresem';
    if (/^Położenie rozrządu/.test(name)) n += ` (rząd ${i + 1})`;
    if (start === '0560') n = i ? 'Napięcie instalacji: niestabilne' : name;
    add(code, n, +sev, WHY[g]);
  });
}
/* ---------- sieć ---------- */
const u = n => 'U' + String(n).padStart(4, '0');
const BUS = ['usterka', 'działanie', '(+) przerwa', '(+) napięcie za niskie', '(+) napięcie za wysokie', '(−) przerwa', '(−) napięcie za niskie', '(−) napięcie za wysokie', '(−) zwarcie z (+)'];
['Szybka magistrala CAN', 'Średnia magistrala CAN', 'Wolna magistrala CAN', ...'ABCDE'.split('').map(l => 'Magistrala pojazdu ' + l)].forEach((b, i) => BUS.forEach((t, k) => add(u(1 + 9 * i + k), `${b}: ${t}`, 3, WHY.x)));
add('U0073', 'Magistrala komunikacyjna wyłączona', 3, WHY.x);
// Moduły w kolejności numerów; ta sama lista służy trzem seriom
const SAME = ['sterownik silnika', 'sterownik skrzyni', 'skrzynia rozdzielcza', 'moduł zmiany biegów', 'tempomat', 'sterownik wtryskiwaczy', 'sterownik świec żarowych', 'sterownik przepustnicy', 'sterownik paliwa alternatywnego', 'sterownik pompy paliwa', 'sterownik silnika elektrycznego', 'sterownik akumulatora napędu A', 'sterownik akumulatora napędu B', 'sprzęgło napędu 4x4', 'ABS', 'układ stabilizacji (ESP)', 'hamulec postojowy', 'sterownik hamulców', 'sterownik siły wspomagania', 'wspomaganie kierownicy', 'poziomowanie zawieszenia', 'moduł nadwozia', 'zegary', 'klimatyzacja', 'dogrzewanie', 'immobilizer', 'moduł zabezpieczenia auta', 'czujnik kąta skrętu', 'moduł kolumny kierownicy', 'czujniki ciśnienia w oponach', 'moduł nadwozia A'];
const S3 = /silnika$|skrzyni$|ABS|ESP|hamul|wspomaga|przepustnicy|wtryskiwaczy|immobilizer/;
add('U0300', 'Niezgodne oprogramowanie sterowników', 2, WHY.q); add('U0400', 'Błędne dane z sieci', 2, WHY.u);
SAME.forEach((m, i) => { add(u(301 + i), 'Niezgodne oprogramowanie: ' + m, 2, WHY.q); add(u(401 + i), 'Błędne dane: ' + m, 2, WHY.u); });
const lost = (n, m) => add(u(n), 'Brak łączności: ' + m, S3.test(m) || /poduszek|światła$/.test(m) ? 3 : 1, WHY.u);
const seq = (n, a) => a.forEach((m, i) => lost(n + i, m)), abc = (n, s, m) => seq(n, s.split('').map(l => m + ' ' + l));
seq(102, SAME.slice(2, 12)); seq(112, ['sterownik akumulatora napędu B', 'sterownik emisji spalin', 'sprzęgło napędu 4x4', 'sterownik silnika B']);
seq(122, ['układ stabilizacji (ESP)', 'czujnik obrotu nadwozia', 'czujnik przyspieszenia poprzecznego', 'czujnik przyspieszeń', 'czujnik kąta skrętu', 'czujniki ciśnienia w oponach', 'hamulec postojowy', 'sterownik hamulców', 'sterownik siły wspomagania']);
lost(132, 'poziomowanie zawieszenia'); abc(141, 'ABCDE', 'moduł nadwozia'); abc(146, 'ABCDE', 'moduł pośredniczący sieci');
seq(152, ['moduł poduszek bocznych lewych', 'moduł poduszek bocznych prawych', 'czujnik obecności pasażera']); seq(156, ['centrum informacji A', 'centrum informacji B', 'wyświetlacz na szybie', 'czujniki parkowania', 'moduł sygnałów dźwiękowych', 'kompas', 'wyświetlacz nawigacji', 'nawigacja', 'klimatyzacja', 'klimatyzacja z tyłu', 'dogrzewanie', 'immobilizer', 'moduł zabezpieczenia auta', 'szyberdach']);
abc(170, 'ABCDEFGHIJ', 'czujnik układu poduszek'); seq(180, ['automatyczne światła', 'regulacja wysokości reflektorów', 'moduł świateł przednich', 'moduł świateł tylnych', 'radio', 'antena', 'wzmacniacz audio']); abc(187, 'ABCD', 'odtwarzacz lub zmieniarka');
seq(191, ['telewizja', 'komputer osobisty', 'moduł dźwięku cyfrowego A', 'moduł dźwięku cyfrowego B', 'odbiornik rozrywki', 'rozrywka na tylnych fotelach', 'moduł telefonu', 'telematyka']); abc(199, 'ABCDEFG', 'moduł drzwi'); seq(206, ['składany dach', 'sterowanie ruchomym dachem']); abc(208, 'ABCD', 'moduł fotela');
seq(212, ['moduł kolumny kierownicy', 'moduł lusterek', 'moduł zdalnego sterowania']); abc(215, 'ABCDEFG', 'przełącznik drzwi'); abc(222, 'ABCDEFG', 'silnik szyby'); seq(229, ['podgrzewanie kierownicy', 'moduł klapy bagażnika', 'czujnik deszczu', 'czujnik martwego pola, lewy', 'czujnik martwego pola, prawy', 'moduł komfortu', 'czujnik odległości tempomatu']);
export const SERIES = [...out.values()];
