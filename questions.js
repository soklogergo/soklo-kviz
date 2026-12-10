// Kérdésbank: [kategória, kérdés, HELYES, helytelen, helytelen, VICCES]
// A szerver minden menetnél véletlenszerűen választ, és a válaszok sorrendjét is keveri.
module.exports = [
  // Történelem
  ['Történelem', 'Melyik évben volt a mohácsi csata?', '1526', '1456', '1514', 'Amikor a Duna még visszafelé folyt'],
  ['Történelem', 'Ki volt Magyarország első királya?', 'I. (Szent) István', 'Géza fejedelem', 'Szent László', 'Mátyás, de csak hétvégente'],
  ['Történelem', 'Melyik napon tört ki az 1848-as forradalom Pesten?', 'Március 15.', 'Október 6.', 'Október 23.', 'Amikor elfogyott a kávé a Pilvaxban'],
  ['Történelem', 'Melyik évben omlott le a berlini fal?', '1989', '1991', '1985', 'Amikor egy Trabant nekitolatott'],
  ['Történelem', 'Melyik napon tört ki az 1956-os forradalom?', 'Október 23.', 'November 4.', 'Augusztus 20.', 'Péntek 13-án'],
  ['Történelem', 'Milyen ünnep van augusztus 20-án?', 'Az államalapítás, Szent István ünnepe', 'Az 1848-as forradalom ünnepe', 'A köztársaság kikiáltása', 'A tűzijáték-elhalasztás napja'],
  ['Történelem', 'Ki volt az Egyesült Államok első elnöke?', 'George Washington', 'Abraham Lincoln', 'Thomas Jefferson', 'Elvis Presley'],
  ['Történelem', 'Melyik évben ünnepelték a honfoglalás ezeréves évfordulóját, a millenniumot?', '1896', '1900', '1867', 'Szilveszterkor, pezsgővel'],
  ['Történelem', 'Kit nevezett Kossuth Lajos „a legnagyobb magyarnak”?', 'Széchenyi Istvánt', 'Deák Ferencet', 'Petőfi Sándort', 'Azt, aki elsőként veszi le a cipőjét'],
  ['Történelem', 'Ki volt Mátyás király második felesége, aki az itáliai reneszánszt Budára hozta?', 'Aragóniai Beatrix', 'Szilágyi Erzsébet', 'Habsburg Mária', 'Egy kolozsvári bíró okos lánya'],
  ['Történelem', 'Hány évig tartott valójában a „százéves háború”?', '116 évig', '100 évig', '99 évig', 'Csak egy nagyon hosszú hétvégéig'],
  ['Történelem', 'Mikor vezették be a forintot?', '1946-ban', '1956-ban', '1990-ben', 'Amikor elfogyott a pengő a perselyből'],
  ['Történelem', 'Melyik évben szállt le az Apollo–11 a Holdon?', '1969', '1965', '1972', 'Egy esős csütörtökön'],

  // Földrajz
  ['Földrajz', 'Mi Magyarország leghosszabb folyója a hazai szakaszát tekintve?', 'A Tisza', 'A Duna', 'A Rába', 'A Rákos-patak, ha esik'],
  ['Földrajz', 'Milyen magas a Kékes, hazánk legmagasabb pontja?', 'Kb. 1014 méter', 'Kb. 1214 méter', 'Kb. 914 méter', 'Felhős napokon kettő'],
  ['Földrajz', 'Mi a Föld legnagyobb óceánja?', 'A Csendes-óceán', 'Az Atlanti-óceán', 'Az Indiai-óceán', 'A Balaton, ha jól kérdezed'],
  ['Földrajz', 'Mi Ausztrália fővárosa?', 'Canberra', 'Sydney', 'Melbourne', 'Kenguruváros'],
  ['Földrajz', 'Melyik országban található Machu Picchu?', 'Peruban', 'Mexikóban', 'Chilében', 'Csepelen, a HÉV mellett'],
  ['Földrajz', 'Hány tagállama van az Európai Uniónak?', '27', '28', '25', 'Annyi, ahány tál étel egy lagzin'],
  ['Földrajz', 'Hány megye van Magyarországon?', '19', '20', '23', 'Egy: amelyikben én lakom'],
  ['Földrajz', 'Milyen mély nagyjából a Balaton legmélyebb pontja, a Tihanyi-kút?', 'Kb. 12 méter', 'Kb. 4 méter', 'Kb. 25 méter', 'Ott, ahol a papucsom elsüllyedt'],
  ['Földrajz', 'Melyik a legnépesebb magyar város Budapest után?', 'Debrecen', 'Szeged', 'Miskolc', 'Kukutyin, ahol a zabot hegyezik'],
  ['Földrajz', 'Melyik a világ legnépesebb országa 2023 óta?', 'India', 'Kína', 'Az Egyesült Államok', 'A Facebook'],
  ['Földrajz', 'Melyik a Föld legnagyobb forró sivataga?', 'A Szahara', 'A Góbi', 'A Kalahári', 'A hűtőm fizetés előtt'],
  ['Földrajz', 'Melyik országnak négyzet alakú a piros zászlaja fehér kereszttel?', 'Svájcnak', 'Ausztriának', 'Angliának', 'A mentőszolgálatnak'],
  ['Földrajz', 'Melyik országból származik az ABBA együttes?', 'Svédországból', 'Norvégiából', 'Dániából', 'Abbáziából'],

  // Tudomány, természet
  ['Tudomány', 'Hány csontja van egy felnőtt embernek?', '206', '186', '256', 'Hétfő reggel egy sem'],
  ['Tudomány', 'Mi adja a Mars vöröses színét?', 'A vas-oxid, vagyis a rozsda', 'A réz', 'A kén', 'A szégyenpír'],
  ['Tudomány', 'Ki fedezte fel a penicillint?', 'Alexander Fleming', 'Louis Pasteur', 'Marie Curie', 'Egy elfelejtett szendvics a hűtőben'],
  ['Tudomány', 'Nagyjából mekkora a fény sebessége?', '300 000 km/s', '300 km/s', '30 000 km/s', 'Épp csak gyorsabb a pletykánál'],
  ['Tudomány', 'Melyik elem vegyjele a „Fe”?', 'A vasé', 'A fluoré', 'A foszforé', 'A feleségé'],
  ['Tudomány', 'Melyik elem vegyjele az „Au”?', 'Az aranyé', 'Az ezüsté', 'Az alumíniumé', '„Au!” – amikor legóra lépsz'],
  ['Tudomány', 'Mit mér a Richter-skála?', 'A földrengések erősségét', 'A szél erősségét', 'A hangerőt', 'A hétfő reggeli rosszkedvet'],
  ['Természet', 'Mi a Föld legnagyobb emlőse?', 'A kék bálna', 'Az afrikai elefánt', 'Az ámbráscet', 'A szomszéd kandúrja karácsony után'],
  ['Természet', 'Melyik a leggyorsabb szárazföldi állat?', 'A gepárd', 'Az oroszlán', 'Az antilop', 'A párom, ha mosogatni kell'],
  ['Természet', 'Hány szíve van a polipnak?', 'Három', 'Egy', 'Kettő', 'Egy sem, azért ilyen hideg'],
  ['Természet', 'Nagyjából meddig vemhes az afrikai elefánt?', 'Kb. 22 hónapig', 'Kb. 9 hónapig', 'Kb. 3 évig', 'Amíg kifér az ajtón'],
  ['Természet', 'Melyik magyar kutyafajta?', 'A puli', 'A bernáthegyi', 'A dalmata', 'A házmester örökbefogadott ebe'],

  // Magyar találmányok, tudósok
  ['Feltalálók', 'Ki az „anyák megmentője”?', 'Semmelweis Ignác', 'Szent-Györgyi Albert', 'Jedlik Ányos', 'Az, aki vasárnap elmosogat'],
  ['Feltalálók', 'Melyik vitamin felfedezéséért kapott Nobel-díjat Szent-Györgyi Albert?', 'A C-vitaminért', 'A D-vitaminért', 'A B12-vitaminért', 'A pálinkavitaminért'],
  ['Feltalálók', 'Ki találta fel a bűvös kockát?', 'Rubik Ernő', 'Kempelen Farkas', 'Bíró László József', 'Egy türelmetlen nagymama'],
  ['Feltalálók', 'Mit talált fel Bíró László József?', 'A golyóstollat', 'A gyufát', 'A porlasztót', 'A bírói sípot'],
  ['Feltalálók', 'Mit fejlesztett ki Csonka János és Bánki Donát?', 'A porlasztót (karburátort)', 'A dinamót', 'A telefonközpontot', 'A tökéletes pörköltreceptet'],
  ['Feltalálók', 'Ki volt az első magyar űrhajós?', 'Farkas Bertalan', 'Simonyi Károly', 'Magyari Béla', 'Mekk Elek'],

  // Irodalom, művészet, film, zene
  ['Kultúra', 'Ki írta a Himnusz szövegét?', 'Kölcsey Ferenc', 'Vörösmarty Mihály', 'Petőfi Sándor', 'Egy unatkozó szatmári diák'],
  ['Kultúra', 'Ki zenésítette meg a Himnuszt?', 'Erkel Ferenc', 'Liszt Ferenc', 'Kodály Zoltán', 'A szomszéd harmonikása'],
  ['Kultúra', 'Ki írta az Egri csillagokat?', 'Gárdonyi Géza', 'Jókai Mór', 'Mikszáth Kálmán', 'Egy egri borász, két pohár után'],
  ['Kultúra', 'Ki írta A Pál utcai fiúkat?', 'Molnár Ferenc', 'Móricz Zsigmond', 'Karinthy Frigyes', 'Nemecsek Ernő nagybátyja'],
  ['Kultúra', 'Kik harcolnak a macskák ellen a Macskafogó című rajzfilmben?', 'Az egerek', 'A kutyák', 'A patkányok', 'A nyugdíjas postások'],
  ['Kultúra', 'Mi a neve A tanú című film gátőr főszereplőjének?', 'Pelikán József', 'Virág elvtárs', 'Bástya elvtárs', 'Magyar Narancs'],
  ['Film', 'Ki rendezte a Titanic című filmet?', 'James Cameron', 'Steven Spielberg', 'Ridley Scott', 'A jéghegy'],
  ['Film', 'Ki alakította Forrest Gumpot?', 'Tom Hanks', 'Kevin Costner', 'Robin Williams', 'Egy doboz bonbon'],
  ['Film', 'Ki volt a Dallas című sorozat ravasz olajmágnása?', 'J. R. Ewing', 'Bobby Ewing', 'Cliff Barnes', 'Az olajkút maga'],
  ['Film', 'Mi volt Columbo hadnagy jellegzetes ruhadarabja?', 'A gyűrött ballonkabát', 'A bőrdzseki', 'A frakk', 'A felesége, akit sosem láttunk'],
  ['Film', 'Mi MacGyver legendás kedvenc eszköze?', 'A svájci bicska', 'A pisztoly', 'A távcső', 'Egy szál főtt spagetti'],
  ['Zene', 'Melyik zenekar dala a Bohemian Rhapsody?', 'A Queené', 'A Beatlesé', 'A Pink Floydé', 'A Kis Kakas Kórusé'],
  ['Zene', 'Ki énekelte a Thriller című slágert?', 'Michael Jackson', 'Prince', 'Lionel Richie', 'A szomszéd, minden éjjel'],
  ['Zene', 'Az Omega melyik dala lett világhírű a Scorpions feldolgozásában?', 'Gyöngyhajú lány', 'Ha én rózsa volnék', 'Mama, kérlek', 'A gyöngytyúkos lány'],
  ['Zene', 'Melyik együttes tagjaként lett ismert Leslie Mandoki az 1979-es Eurovízión?', 'Dschinghis Khan', 'Boney M.', 'Modern Talking', 'Csingiling és barátai'],

  // Sport
  ['Sport', 'Melyik évben győzte le az Aranycsapat 6:3-ra Angliát a Wembleyben?', '1953-ban', '1954-ben', '1956-ban', 'Tegnap, a kocsmában még mindig'],
  ['Sport', 'Ki volt az Aranycsapat legendás „Öcsije”?', 'Puskás Ferenc', 'Kocsis Sándor', 'Hidegkuti Nándor', 'Öcsi a szomszédból'],
  ['Sport', 'Melyik sportágban nyert öt olimpiai aranyat Egerszegi Krisztina?', 'Úszásban', 'Kajak-kenuban', 'Vívásban', 'Szinkronalvásban'],
  ['Sport', 'Hány olimpiai aranyat nyert eddig a magyar férfi vízilabda-válogatott?', 'Kilencet', 'Ötöt', 'Tizenkettőt', 'Egyet, de az nagyon'],
  ['Sport', 'Melyik város rendezte az 1992-es nyári olimpiát?', 'Barcelona', 'Atlanta', 'Szöul', 'Kecskemét'],
  ['Sport', 'Melyik ország nyerte a 2022-es labdarúgó-világbajnokságot?', 'Argentína', 'Franciaország', 'Brazília', 'Gyirmót'],
  ['Sport', 'Hol rendezik a Forma–1 Magyar Nagydíját?', 'A mogyoródi Hungaroringen', 'Zalaegerszegen', 'Debrecenben', 'A Hősök terén, körbe-körbe'],
  ['Sport', 'Melyik teniszgrand slam tornát játsszák füves pályán?', 'Wimbledont', 'A Roland Garrost', 'A US Opent', 'A nagymama kertjében'],

  // Gasztronómia
  ['Gasztronómia', 'Mi a lecsó három fő alapanyaga?', 'Paprika, paradicsom, hagyma', 'Káposzta, répa, bab', 'Krumpli, tojás, tejföl', 'Bármi, ami a hűtőben maradt'],
  ['Gasztronómia', 'Mi adja a gulyásleves jellegzetes piros színét?', 'A fűszerpaprika', 'A kurkuma', 'A sáfrány', 'A szakács elpirulása'],
  ['Gasztronómia', 'Mi a fő különbség a pörkölt és a paprikás között?', 'A paprikásba tejföl kerül', 'A pörkölt mindig halból készül', 'A paprikás édes', 'Csak a neve, meg a hangulat'],
  ['Gasztronómia', 'Miből készül a tiramisu?', 'Mascarponéból, kávéból, babapiskótából', 'Túróból, mákból, dióból', 'Csokoládéból, eperből, tejszínből', 'Egy olasz nagymama titkos átkából'],
  ['Gasztronómia', 'Melyik borvidék híres az aszúboráról?', 'Tokaj', 'Eger', 'Villány', 'A kamra legfelső polca'],
  ['Gasztronómia', 'Melyik növény virágzata ad ízt és kesernyésséget a sörnek?', 'A komló', 'A szőlő', 'A kamilla', 'A komlói kocsmáros bajusza'],

  // Egészség
  ['Egészség', 'Melyik szervünk termeli az inzulint?', 'A hasnyálmirigy', 'A máj', 'A vese', 'A cukrászda'],
  ['Egészség', 'Hány foga van egy felnőttnek a bölcsességfogakkal együtt?', '32', '28', '36', 'Este mind a pohárban van'],
  ['Egészség', 'Melyik vércsoport az úgynevezett általános vörösvérsejt-donor?', 'A 0 negatív', 'Az AB pozitív', 'Az A pozitív', 'A presszókávé'],

  // Otthon, építkezés, ház körül
  ['Otthon', 'Mire szolgál a homlokzati hőszigetelés?', 'Csökkenti a hőveszteséget, energiát spórol', 'Csak a ház színét változtatja meg', 'Növeli a fűtési költséget', 'Hogy a ház ne fázzon meg télen'],
  ['Otthon', 'Mit jelöl az építőiparban az „U-érték”?', 'A hőátbocsátási tényezőt', 'A falak dőlésszögét', 'A tégla tömegét', 'Az ulti-pontszámot a brigádban'],
  ['Otthon', 'Milyen anyagot hívunk köznyelven „hungarocellnek”?', 'Expandált polisztirolt (EPS)', 'Kőzetgyapotot', 'Poliuretán habot', 'Fagyasztott habcsókot'],
  ['Otthon', 'Mire való a vízmérték (libella)?', 'A vízszintesség és függőlegesség ellenőrzésére', 'A víznyomás mérésére', 'A csapvíz minőségének vizsgálatára', 'Hogy a mester ne igyon túl sokat'],
  ['Otthon', 'Nagyjából hány nap alatt éri el a beton a névleges szilárdságát?', 'Kb. 28 nap alatt', 'Kb. 2 nap alatt', 'Kb. egy év alatt', 'Amennyi a kőműves szünetéhez kell'],
  ['Otthon', 'Mi az a tipli (dübel)?', 'Csavar rögzítésére szolgáló, falban táguló elem', 'Egy fajta kalapács', 'Csempevágó szerszám', 'Egy bajor sörfajta'],
  ['Otthon', 'Mi a teendő, ha meggyullad az olaj a serpenyőben?', 'Le kell fedni fedővel vagy tűzoltótakaróval', 'Vizet kell önteni rá', 'Ventilátorral el kell fújni', 'Gyorsan kirakni a Facebookra'],

  // Technika, autók
  ['Technika', 'Melyik évben indult a Facebook?', '2004-ben', '1999-ben', '2010-ben', 'Amikor a nagymama megtanult lájkolni'],
  ['Technika', 'Mi volt a Nokia 3310 legendás beépített játéka?', 'A Snake (kígyós játék)', 'A Tetris', 'A Pac-Man', 'Ki tud tovább csörögni a buszon'],
  ['Technika', 'Melyik videójáték-cég kabalafigurája Super Mario?', 'A Nintendóé', 'A Segáé', 'Az Ataridé', 'A Fővárosi Vízműveké'],
  ['Autók', 'Mit jelent egy terepjárón a „4×4” jelölés?', 'Összkerékhajtást', 'Négy hengert', 'Négy ajtót', 'Négy gyereket, négy szendviccsel'],
  ['Autók', 'Melyik országban gyártották a Trabantot?', 'Az NDK-ban', 'Csehszlovákiában', 'A Szovjetunióban', 'Egy kispesti kartondobozgyárban'],
  ['Autók', 'Melyik autómárka emblémája a négy összefonódó karika?', 'Az Audié', 'Az Opelé', 'A Toyotáé', 'Az olimpiai bizottság szolgálati kocsijáé'],
  ['Autók', 'Melyik országban gyártották az Ikarus buszokat?', 'Magyarországon', 'Lengyelországban', 'Az NDK-ban', 'A Mikulás műhelyében'],

  // Hétköznapok, pénz, nyelv
  ['Hétköznapok', 'Mennyi 15% kedvezmény egy 20 000 forintos termékre?', '3000 Ft', '1500 Ft', '2000 Ft', 'Egy kávé meg egy kifli'],
  ['Hétköznapok', 'Mennyi az általános ÁFA-kulcs Magyarországon?', '27%', '25%', '20%', 'Igen, igen, túl sok'],
  ['Hétköznapok', 'Ki látható a 20 000 forintos bankjegyen?', 'Deák Ferenc', 'Széchenyi István', 'Kossuth Lajos', 'Egy bankpénztáros mosolya'],
  ['Hétköznapok', 'Melyik a legrégebbi állandó Duna-híd Budapesten?', 'A Széchenyi lánchíd', 'Az Erzsébet híd', 'A Margit híd', 'A csepeli komp deszkája'],
  ['Hétköznapok', 'Milyen magas a Parlament és a Szent István-bazilika?', 'Mindkettő 96 méter', 'Mindkettő 69 méter', 'Mindkettő 120 méter', 'Három zsiráf egymás hátán'],
  ['Nyelv', 'Hogyan írjuk helyesen?', 'Muszáj', 'Muszály', 'Muszálj', 'Majd holnap megírom'],
  ['Nyelv', 'Hány betűből áll a magyar ábécé?', '44', '40', '26', 'Ahányat a gyerek a falra rajzolt'],
  ['Nyelv', 'Mit jelent a „mamlasz” szó?', 'Mafla, ügyetlen embert', 'Csinos lányt', 'Egy fűszernövényt', 'A mamut és a lazac keverékét'],
  ['Nyelv', 'Mit jelent a „Hátravan még a feketeleves” szólás?', 'A java, a kellemetlen rész még csak most jön', 'Elfogyott a kávé', 'Ideje hazaindulni', 'Ebéd után még mosogatni is kell'],
  ['Nyelv', 'Mit jelent a „Ki mint vet, úgy arat” közmondás?', 'Tetteink következménye visszaüt ránk', 'Aratás előtt mindig vetni kell', 'A kertész mindig gazdag', 'A kombájnosnak mindig igaza van'],
];
