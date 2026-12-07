/* ============================================================
   HAZATÉRÉS — a falu lakói és a munkák
   Every villager keeps one (or more) of the knight's works.
   Line format: "text"  or  {who:'lovag', t:'text'} for the knight's own thoughts.
   ============================================================ */

window.PERIODS = {
  regi: { name: 'Óváros', sub: 'Tavaly · 2025/26', season: 'ősz' },
  uj: { name: 'Virágmezők', sub: 'Ez a félév · 2026 ősz', season: 'tavasz' },
  jovo: { name: 'Északi út', sub: 'Jövő félév · 2027 tavasz', season: 'köd' }
};

window.PROJECTS = {
  /* ---------------------------------------------------- TAVALY */
  tavak: {
    title: 'Nyaralótavak Magyarországon', period: 'regi', date: '2025. szeptember',
    tags: ['HTML', 'CSS', 'képek', 'aloldalak'],
    url: 'projektek/regi/tavak/index.html', img: 'projektek/kepek/tavak.jpg',
    task: 'Ismertető oldal négy kisebb magyar tóról (Pécsi-tó, Bánki-tó, Tisza-tó, Vadása-tó): adatok, keletkezés, képgaléria és térkép.',
    learned: 'Az első igazi weboldalam. Itt tanultam meg, hogyan épül fel egy HTML-dokumentum, hogyan kell képeket és mappákat rendezni, és hogy a kék háttér nem mindig jó ötlet.'
  },
  nyaralo: {
    title: 'Kiadó nyaraló a Mátrában', period: 'regi', date: '2025. szeptember',
    tags: ['HTML', 'táblázat', 'lista', 'háttérkép'],
    url: 'projektek/regi/nyaralo/index.html', img: 'projektek/kepek/nyaralo.jpg',
    task: 'Egy hirdetési oldal egy mátraszentimrei nyaralóhoz: jellemzők listában, árak táblázatban, képek, elérhetőség.',
    learned: 'Táblázatok (table, tr, td, th), felsorolások és a mailto: link. Meg az, hogy egy hirdetésnek először a lényeget kell mondania.'
  },
  termekoldal: {
    title: 'Termékoldal', period: 'regi', date: '2025. október',
    tags: ['HTML', 'CSS', 'navigáció', 'dobozok'],
    url: 'projektek/regi/termekoldal/index.html', img: 'projektek/kepek/termekoldal.jpg',
    task: 'Egy webshop-szerű termékoldal menüvel (Product, Shop, Blog), oldalsávval és három iPhone-modell kártyájával.',
    learned: 'Fejléc, menü, oldalsáv: az oldal szerkezete divekből. És az, hogy a cián meg a sárga együtt nagyon hangos.'
  },
  formula1: {
    title: 'Pozicionálás — Forma 1', period: 'regi', date: '2025. október',
    tags: ['CSS', 'position', 'absolute', 'relative'],
    url: 'projektek/regi/formula1/index.html', img: 'projektek/kepek/formula1.jpg',
    task: 'A 2025-ös Forma 1-es csapatok (Red Bull, McLaren, Ferrari, Mercedes) oldala, ahol minden elem a CSS position tulajdonsággal kerül a helyére.',
    learned: 'A static, relative, absolute, fixed és sticky közti különbség. Most már tudom, miért ugrik el néha egy doboz a képernyő sarkába.'
  },
  'nth-child': {
    title: 'nth-child() gyakorló', period: 'regi', date: '2025. október',
    tags: ['CSS', 'szelektorok', 'nth-child', 'táblázat'],
    url: 'projektek/regi/nth-child/index.html', img: 'projektek/kepek/nth-child.jpg',
    task: 'Listaelemek és táblázatsorok formázása csak szelektorokkal: minden második világoskék, a harmadik félkövér és piros, a páros sorok szürkék.',
    learned: 'Az :nth-child() szelektort és azt, hogy HTML-módosítás nélkül, pusztán CSS-sel is mintát lehet vinni egy listába.'
  },
  sakktabla: {
    title: 'Sakktábla', period: 'regi', date: '2025. október',
    tags: ['CSS', 'grid', 'képek', 'ismétlődés'],
    url: 'projektek/regi/sakktabla/index.html', img: 'projektek/kepek/sakktabla.jpg',
    task: 'Egy 8×8-as sakktábla felépítése HTML-lel és CSS-sel, bábukkal.',
    learned: 'Hogyan lesz 64 egyforma elemből rendezett minta, és mennyire fontos az egységes méretezés.'
  },
  flex: {
    title: 'Flex teszt', period: 'regi', date: '2025. november',
    tags: ['CSS', 'flexbox'],
    url: 'projektek/regi/flex/index.html', img: 'projektek/kepek/flex.jpg',
    task: 'Hét blokk elrendezése flexboxszal: irány, tördelés, igazítás.',
    learned: 'A display: flex, a justify-content és az align-items. Azóta minden elrendezést flexben gondolok el először.'
  },
  'autok-dolgozat': {
    title: 'Dolgozat — Autók', period: 'regi', date: '2025. november',
    tags: ['CSS', 'grid', 'dolgozat'],
    url: 'projektek/regi/autok-dolgozat/index.html', img: 'projektek/kepek/autok-dolgozat.jpg',
    task: 'Dolgozatfeladat: oldalszerkezet építése megadott terv alapján, rácsos elrendezéssel.',
    learned: 'Időre dolgozni. A kerettel (border) kirajzolt dobozok sokat segítenek, amíg az ember még nem látja a szerkezetet.'
  },
  grid: {
    title: 'Grid feladat', period: 'regi', date: '2025. december',
    tags: ['CSS', 'grid'],
    url: 'projektek/regi/grid/index.html', img: 'projektek/kepek/grid.jpg',
    task: 'Hat elem elrendezése CSS griddel.',
    learned: 'A grid-template-columns és a sorok/oszlopok gondolkodásmód. A flex egy sorban, a grid két irányban gondolkodik.'
  },
  'grid-gyakorlo': {
    title: 'Grid gyakorló', period: 'regi', date: '2025. november',
    tags: ['CSS', 'grid', 'header', 'section'],
    url: 'projektek/regi/grid-gyakorlo/index.html', img: 'projektek/kepek/grid-gyakorlo.jpg',
    task: 'Klasszikus oldalváz (fejléc, szekciók, lábléc) gridben.',
    learned: 'A grid-area nevekkel szinte le lehet rajzolni az oldalt a CSS-ben.'
  },
  kepkeretek: {
    title: 'Képkeretek', period: 'regi', date: '2025. november',
    tags: ['CSS', 'border', 'képek'],
    url: 'projektek/regi/kepkeretek/index.html', img: 'projektek/kepek/kepkeretek.jpg',
    task: 'Képek elhelyezése egy falon, mintha bekeretezett festmények lógnának egy szobában.',
    learned: 'Pozicionálás egy háttérképen belül, keretek és árnyékok.'
  },
  animaciok: {
    title: 'CSS animáció — közlekedési lámpa', period: 'regi', date: '2025. december',
    tags: ['CSS', '@keyframes', 'animation'],
    url: 'projektek/regi/animaciok/index.html', img: 'projektek/kepek/animaciok.jpg',
    task: 'Egy közlekedési lámpa, amelynek színei CSS animációval váltakoznak.',
    learned: 'A @keyframes, az animation-duration és a delay. Meg azt, hogy az animáció végén az elem visszaugrik az eredeti állapotába, hacsak nem mondod neki, hogy maradjon.'
  },
  leopard: {
    title: 'Leopárdok', period: 'regi', date: '2025. december',
    tags: ['HTML', 'CSS', 'képek'],
    url: 'projektek/regi/leopard/index.html', img: 'projektek/kepek/leopard.jpg',
    task: 'Ismertető oldal leopárdokról, képekkel.',
    learned: 'Képek mappába szervezése és egységes megjelenítése.'
  },
  hajo: {
    title: 'Hajó animáció', period: 'regi', date: '2026. január',
    tags: ['CSS', 'animation', 'transform'],
    url: 'projektek/regi/hajo/index.html', img: 'projektek/kepek/hajo.jpg',
    task: 'Egy kis jelenet: tenger, felkelő nap és egy hajó, amely animációval elindul.',
    learned: 'Több animáció összehangolása egy jelenetben, transform és keyframe-ek.'
  },
  kepmeretezo: {
    title: 'Képméretező gombok', period: 'regi', date: '2026. január',
    tags: ['JavaScript', 'onclick', 'style'],
    url: 'projektek/regi/kepmeretezo/index.html', img: 'projektek/kepek/kepmeretezo.jpg',
    task: 'Gombok, amelyek egy kép méretét változtatják: keskenyít, lapít, magasít, szélesít, plusz színező.',
    learned: 'Az első JavaScript-eseménykezelőim: getElementById, onclick és a style tulajdonság módosítása kódból.'
  },
  slider: {
    title: 'Csúszkás képméretező', period: 'regi', date: '2026. február',
    tags: ['JavaScript', 'input range', 'oninput'],
    url: 'projektek/regi/slider/index.html', img: 'projektek/kepek/slider.jpg',
    task: 'A kép szélessége és magassága csúszkával állítható, a felirat gombbal törölhető vagy kiírható.',
    learned: 'Az oninput esemény és a range input. A csúszka értékéből + "px" lesz a méret.'
  },
  szovegformazo: {
    title: 'Szövegformázó', period: 'regi', date: '2026. január',
    tags: ['JavaScript', 'DOM', 'console.log'],
    url: 'projektek/regi/szovegformazo/index.html', img: 'projektek/kepek/szovegformazo.jpg',
    task: 'Gombok egy szöveg formázására: színez, nagyít, töröl.',
    learned: 'A console.log mint barát, és hogy a 500px-es betűméret nem jó ötlet, de nagyon vicces.'
  },
  szinezo: {
    title: 'Színező', period: 'regi', date: '2026. január',
    tags: ['JavaScript', 'input', 'style'],
    url: 'projektek/regi/szinezo/index.html', img: 'projektek/kepek/szinezo.jpg',
    task: 'A felhasználó beírja a színt és a méretet, a doboz pedig átszíneződik és átméreteződik.',
    learned: 'Input mezők értékének kiolvasása (.value) és felhasználása a stílusban.'
  },
  scss: {
    title: 'Preprocesszorok — SCSS', period: 'regi', date: '2026. január',
    tags: ['SCSS', 'változók', 'beágyazás'],
    url: 'projektek/regi/scss/index.html', img: 'projektek/kepek/scss.jpg',
    task: 'Egy oldal stílusa SCSS-ben megírva, majd CSS-re fordítva.',
    learned: 'Változók, beágyazott szabályok és a fordítás lépése. A böngésző csak a CSS-t látja, a szép recept nálad marad.'
  },
  'random-allatok': {
    title: 'Random gombok — állatok', period: 'regi', date: '2026. február',
    tags: ['JavaScript', 'tömbök', 'Math.random'],
    url: 'projektek/regi/random-allatok/index.html', img: 'projektek/kepek/random-allatok.jpg',
    task: 'Gombnyomásra véletlenszerű állat (sarki róka, pelikán, aligátor) címe, leírása és képe jelenik meg.',
    learned: 'Tömbök, indexek és a Math.floor(Math.random() * hossz) minta.'
  },
  'design-verziok': {
    title: 'Dolgozat — Design verziók', period: 'regi', date: '2026. február',
    tags: ['JavaScript', 'gombok', 'csúszka'],
    url: 'projektek/regi/design-verziok/index.html', img: 'projektek/kepek/design-verziok.jpg',
    task: 'Három gomb háromféle stílust ad egy bekezdésnek, egy csúszka pedig a kép méretét állítja.',
    learned: 'Ugyanaz a tartalom többféle kinézettel. Ez a webdesign lényege dióhéjban.'
  },
  kepmutato: {
    title: 'Képmutató', period: 'regi', date: '2026. február',
    tags: ['JavaScript', 'tömbök', 'galéria'],
    url: 'projektek/regi/kepmutato/index.html', img: 'projektek/kepek/kepmutato.jpg',
    task: 'Lapozható képgaléria (bal/jobb), felirattal, és új kép hozzáadásának lehetőségével.',
    learned: 'Index léptetése és körbefordítása a tömb végén. Egy galéria tulajdonképpen egy tömb meg egy szám.'
  },
  szamkitalalo: {
    title: 'Találd ki, mire gondoltam!', period: 'regi', date: '2026. február',
    tags: ['JavaScript', 'if-else', 'számláló'],
    url: 'projektek/regi/szamkitalalo/index.html', img: 'projektek/kepek/szamkitalalo.jpg',
    task: 'Számkitalálós játék 1 és 100 között: a gép sorsol, a játékos tippel, a program súg („Mondj nagyobbat”).',
    learned: 'Feltételek, számláló és a játéklogika. Ez volt az első dolog, amivel tényleg játszani lehetett.'
  },
  dobozok: {
    title: 'Kilenc doboz — események', period: 'regi', date: '2026. március',
    tags: ['JavaScript', 'események', 'setTimeout', 'form'],
    url: 'projektek/regi/dobozok/index.html', img: 'projektek/kepek/dobozok.jpg',
    task: 'Kilenc doboz, mindegyik más eseményre reagál: kattintás, hover, dupla kattintás, eltűnés és visszatérés, keypress, egérmozgás, űrlapküldés, számológép.',
    learned: 'Szinte minden DOM-esemény egy helyen: onclick, ondblclick, onmouseover, onkeypress, onmousemove, onsubmit. Plusz a setTimeout.'
  },
  'dobozok-gyakorlo': {
    title: 'Kilenc doboz — gyakorló', period: 'regi', date: '2026. március',
    tags: ['JavaScript', 'események'],
    url: 'projektek/regi/dobozok-gyakorlo/index.html', img: 'projektek/kepek/dobozok-gyakorlo.jpg',
    task: 'A dobozos eseménykezelő feladat gyakorló változata.',
    learned: 'Ugyanazt a feladatot másodszor megoldani gyorsabb, és ilyenkor jönnek elő a valódi kérdések.'
  },
  'dobozok-dolgozat': {
    title: 'Kilenc doboz — dolgozat', period: 'regi', date: '2026. március',
    tags: ['JavaScript', 'dolgozat'],
    url: 'projektek/regi/dobozok-dolgozat/index.html', img: 'projektek/kepek/dobozok-dolgozat.jpg',
    task: 'A dobozos feladat dolgozatként, időre.',
    learned: 'Nyugodtan maradni, amikor a negyedik doboz nem jön vissza.'
  },
  'lc-terminal': {
    title: 'LC Terminal — az első portfólió', period: 'regi', date: '2026. május',
    tags: ['HTML', 'CSS', 'animáció', 'JavaScript'],
    url: 'projektek/regi/lc-terminal/boot.html', img: 'projektek/kepek/lc-terminal.jpg',
    task: 'Az első portfólióm nyitóképernyője: terminál-stílusú betöltés, zöld betűk, töltőcsík, majd egy „Boot” gomb.',
    learned: 'Hangulatot teremteni pár sor CSS-sel. A „Boot” gomb egy portfóliónak indult, ami sosem készült el. Ez a falu az, ami utána jött.',
    note: 'A „Boot” gomb egy nem létező oldalra (index.html) vezetett. Szándékosan nem javítottam ki: így maradt meg.'
  },
  homerseklet: {
    title: 'Hőmérséklet-statisztika', period: 'regi', date: '2026. június',
    tags: ['JavaScript', 'diagram', 'tömbök'],
    url: 'projektek/regi/homerseklet/index.html', img: 'projektek/kepek/homerseklet.jpg',
    task: 'Napi hőmérsékletek rögzítése és megjelenítése vonaldiagramként.',
    learned: 'Adatból rajzolni: oszlopok magassága a mért érték alapján, dátumok léptetése.'
  },
  kockadobo: {
    title: 'Kockadobó statisztika', period: 'regi', date: '2026. június',
    tags: ['JavaScript', 'Math.random', 'statisztika'],
    url: 'projektek/regi/kockadobo/index.html', img: 'projektek/kepek/kockadobo.jpg',
    task: 'Dobókocka-szimulátor, amely számolja, hányszor jött ki az egyes szám, és oszlopdiagramon mutatja.',
    learned: 'Sok dobásnál a véletlen is kiegyenlítődik. Nem kell hinni benne, meg lehet nézni.'
  },
  jegyzetek: {
    title: 'Tavalyi jegyzetek', period: 'regi', date: '2025/26',
    tags: ['szelektorok', 'meta adatok', 'összefoglaló'],
    url: 'projektek/regi/jegyzetek/szelektorok.txt', img: null, notes: true,
    task: 'Saját jegyzeteim a félévről: szelektorok, meta adatok, a félév anyaga.',
    learned: 'Amit leírsz, arra jobban emlékszel.'
  },

  /* ---------------------------------------------------- EZ A FÉLÉV */
  ismetles: {
    title: 'Ismétlő dolgozat — CSS és JavaScript', period: 'uj', date: '2026. szeptember',
    tags: ['JavaScript', 'események', 'ismétlés'],
    url: 'projektek/uj/ismetles/index.html', img: 'projektek/kepek/ismetles.jpg',
    task: 'Félév eleji ismétlés: gomb színének váltása, szöveg elrejtése, véletlenszám-dobás, lista bővítése.',
    learned: 'Nyár után visszarázódni. Kapcsoló változóval (true/false) oda-vissza állapotot kezelni.',
    note: 'A „Mutat / Elrejt” gomb még nem működik: a style.opacity-t függvényként hívtam meg. Javításra vár.'
  },
  filmek: {
    title: 'Filmek megjelenítése', period: 'uj', date: '2026. szeptember',
    tags: ['JavaScript', 'tömbök', 'template literal', 'ciklus'],
    url: 'projektek/uj/filmek/index.html', img: 'projektek/kepek/filmek.jpg',
    task: 'Filmcímek és plakátok tömbökben, „listáz” és „random” gombokkal, véletlenszerű korhatárral.',
    learned: 'Template stringek (backtick) és for-ciklus: HTML-t építeni JavaScriptből. Az első lépés a fetch felé.'
  },
  adatletoltes: {
    title: 'Adatletöltés — teendők', period: 'uj', date: '2026. október',
    tags: ['fetch', 'JSON', 'API'],
    url: 'projektek/uj/adatletoltes/index.html', img: 'projektek/kepek/adatletoltes.jpg',
    task: 'Teendőlista letöltése egy nyilvános API-ról (jsonplaceholder), egy véletlenszerű teendő kiírása, és hogy kész van-e.',
    learned: 'A fetch → .then(response.json()) → .then(feldolgozás) lánc. Az adat nem itt van, hanem valahol messze, és várni kell rá.',
    note: 'Gombnyomásra hibát dob: a „szoveg” változót az if-ágakon belül hoztam létre, így kívül nem látszik. Javításra vár.'
  },
  kutyas: {
    title: 'Kutyás — random kutyakép', period: 'uj', date: '2026. november',
    tags: ['fetch', 'API', 'képek'],
    url: 'projektek/uj/kutyas/index.html', img: 'projektek/kepek/kutyas.jpg',
    task: 'Gombnyomásra egy véletlenszerű kutyafotó érkezik a dog.ceo API-ról.',
    learned: 'Képet is lehet API-ból kapni: a válasz egy URL, amit beteszünk egy img src-be.'
  },
  filmkereso: {
    title: 'MovieSearch — filmkereső', period: 'uj', date: '2026. november',
    tags: ['fetch', 'OMDb API', 'űrlap', 'Bootstrap'],
    url: 'projektek/uj/filmkereso/index.html', img: 'projektek/kepek/filmkereso.jpg',
    task: 'Filmkereső cím és évszám alapján az OMDb API-val: a találatok plakáttal, címmel és évvel jelennek meg.',
    learned: 'Űrlap onsubmit eseménye, preventDefault, URL összerakása a felhasználó adataiból, és a kapott lista kirajzolása.'
  }
};

/* ============================================================
   THE VILLAGERS
   ============================================================ */
window.VILLAGERS = {

  /* ------------------------------------------ ÓVÁROS — tavaly */
  halasz: {
    name: 'Öreg Bendegúz', role: 'halász, a falu legidősebb lakója', projects: ['tavak'],
    greet: [
      'Nocsak, ki jött haza! A kis lovag. Megnőttél… vagy én mentem össze. Kilencvenkét évesen ezt már nem tudja az ember.',
      'Ülj le egy kicsit. A halak úgyse sietnek. Én se.'
    ],
    work: [
      'Emlékszel, amikor először jöttél le ide a partra? Egy lapot akartál csinálni a tavakról. A legeslegelső munkád volt.',
      'Négy tó: a Pécsi, a Bánki, a Tisza meg a Vadása. Képekkel, térképpel, mindennel. Kék volt, mint ez a víz.',
      'Görbe volt, és nagyon büszke voltál rá. Én is.'
    ],
    self: [
      'Hetven éve ülök ezen a tavon. Egyszer fogtam egy akkora pontyot, hogy… na jó. Ekkorát.',
      'A feleségem mindig mondta, hogy nem a hal miatt jövök ide, hanem mert szeretek ülni. Igaza volt. Most is ülök.'
    ],
    gossip: [
      'Mit mondasz? Hogy a lámpás megint a lámpáival beszél? Hát persze. Mindenkinek kell valaki.',
      'A molnár azt mondja, délről fúj a szél. Én azt mondom, a szél onnan fúj, ahonnan akar. Mint a fiatalok.'
    ],
    heart: 'Te is úgy nézel északra, ahogy én néztem a vizet, amikor vártam valakit. Az ilyen nézés nem a halaknak szól.',
    again: ['Megint itt vagy? Jól teszed. Itt jó.', 'Csss… harap. Nem, mégse.']
  },

  fogados: {
    name: 'Margit', role: 'fogadós, a falu hangja', projects: ['nyaralo'],
    greet: [
      'NA VÉGRE! Hát hazajöttél! Gyere ide, hadd öleljelek meg… jaj, a páncél. Na mindegy.',
      'Éhes vagy? Persze, hogy éhes vagy. Aki háborúból jön, az mindig éhes. Meg sovány. Te is sovány vagy.'
    ],
    work: [
      'Emlékszel a hirdetésre, amit nekem csináltál? A mátrai nyaraló! Négy kétágyas szoba, parkosított kert, téliesítve!',
      'Táblázat az árakkal, képek a házról, minden. Azóta is onnan jönnek a vendégek.',
      'Na jó, kettő jött. De az is valami!'
    ],
    self: [
      'Huszonkét éve viszem a fogadót. Láttam már részeg lovagot, síró lovagot, éneklő lovagot.',
      'Csak olyat nem, aki csendben hazajön, és ennyire… messze néz.'
    ],
    gossip: [
      'A zsoldos megint a háborúról mesél odakint. Minden alkalommal nagyobb a sárkány.',
      'A szabó szerint rosszul áll a köpenyed. A szabó szerint mindenkin rosszul áll minden.',
      'Az alkimista tegnap háromszor robbantott. Kétszer szándékosan, azt mondja.'
    ],
    heart: 'Tudod, hány pergament vettél tőlem tegnap? Hetet. Ennyi levelet senki nem ír a nagymamájának.',
    again: ['Leves van. Mindig van leves.', 'Ülj le, ne álldogálj, idegesítesz!']
  },

  arus: {
    name: 'Vince', role: 'vándorkereskedő, messzi földek csodáival', projects: ['termekoldal'],
    greet: [
      'Lovag uram! Pont magára vártam! Igazából mindenkire várok, de magára egy kicsit jobban.',
      'Messzi földről hozott csodák, uram! Fényes kis üvegtáblák. Belenézel, és a világ visszanéz.'
    ],
    work: [
      'Emlékszik, mikor csináltunk nekik egy rendes boltot? Menü felül: Product, Shop, Blog! Oldalt a kategóriák!',
      'És három méretben kínáltuk őket: sima, Pro és Pro Max.',
      'Hogy mi a különbség? Uram. Senki nem tudja. Én se. De a Pro Max-ot vették a legtöbben.'
    ],
    self: [
      'Én mindent el tudok adni. Egyszer eladtam egy kútnak egy vödröt.',
      'Jó, a kút gazdájának. De a kút is boldog volt.'
    ],
    gossip: [
      'A festőlány minden színt megvesz, amit hozok. Egyszer eladtam neki a „láthatatlan kéket”. Azóta keresi.',
      'A remete? Neki nem tudok eladni semmit. Azt mondta, neki már van egy „terminálja”. Fogalmam sincs, mi az.'
    ],
    heart: 'Északról is hozok néha árut. Ha valakinek… üzenetet kéne vinni, csak szóljon. Nem kérdezek. Csak a díjat.',
    again: ['Ma akciós minden, ami tegnap is az volt!', 'Uram! Most jött új szállítmány. Ugyanaz, mint a régi, csak frissebb.']
  },

  lovasz: {
    name: 'Panna', role: 'lovászmester, versenyőrült', projects: ['formula1'],
    greet: [
      'Szia! Bocs, nem érek rá, rajt van! Mindig rajt van! Na jó, van egy percem. Harminc másodpercem.',
      'Négy lovam van, négy istálló, és mind versenyez. Red Bull, McLaren, Ferrari, Mercedes.'
    ],
    work: [
      'Te csináltad nekem a pozíciós táblát! Minden ló pontosan oda került, ahova kellett. Absolute, relative, fixed!',
      'A Ferrari megint az utolsó helyről indult. Stratégia, azt mondja. Valami stratégia.',
      'Szerintem a Ferrari csak szereti a kilátást hátulról.'
    ],
    self: [
      'Gyerekkorom óta lovakkal vagyok. Embereket nem értem. A lovak legalább megmondják, ha valami bajuk van.',
      'Egyszer megnyertem a megyei versenyt egy pónival. A póni azóta is nagyképű.'
    ],
    gossip: [
      'A kovács patkókat csinál a lovaimnak. Mindig mond is valamit közben. Egy szót. Általában azt, hogy „patkó”.',
      'Láttad a fegyvermestert a mezőn? Rád vár. Mondjuk ő mindig mindenkire vár. Meg kiabál.'
    ],
    heart: 'Tudod, mi a jó a versenyben? Tudod, hol a cél. A szívvel ez nehezebb.',
    again: ['Box, box, box!', 'Ma a Mercedes nyert. Megint. Unalmas.']
  },

  kovacs: {
    name: 'Tódor', role: 'kovács, kevés szavú óriás', projects: ['kepmeretezo', 'slider'],
    greet: ['…', 'Szia.', 'Jó, hogy itthon vagy.'],
    work: [
      'Keskenyít. Lapít. Magasít. Szélesít.',
      'Így formálom a vasat. Így formáltad a képeket is. Gombokkal.',
      'Aztán csúszkával. Az jobb volt. Finomabb.'
    ],
    self: ['Verset írok.', 'Ne mondd el senkinek.', '„Izzik a vas, izzik a nyár, / valaki valahol mindig vár.” …Még dolgozom rajta.'],
    gossip: ['A lovász hangos.', 'Jó ember.', 'Hangos.'],
    heart: 'A vasat melegen kell formálni. A szívet is. Ne várd meg, amíg kihűl.',
    again: ['…', 'Hm.', '*kling*']
  },

  keretezo: {
    name: 'Fülöp', role: 'képkeretező és önjelölt nagy művész', projects: ['kepmutato', 'kepkeretek'],
    greet: [
      'Ó! Ó! Ne mozdulj! Ez a fény! Ez a póz! Ez egy… nem, elmúlt. Kár.',
      'Isten hozott itthon, lovag. A háború rémes, de elismerem, drámai.'
    ],
    work: [
      'A képmutató! Bal, jobb, bal, jobb. Minden képnek felirat! Felirat nélkül a kép csak… egy kép!',
      'És a keretes fal. Bekereteztük a képeket egy szobában, mintha múzeum lenne. Az én múzeumom. A miénk. Inkább az enyém.',
      'Mindent keretbe kell tenni, lovag. Az emlékeket is. Akkor nem folynak szét.'
    ],
    self: [
      'Engem még nem fedezett fel senki. De ez csak idő kérdése. Kétszáz év, legfeljebb.',
      'A legnagyobb művem egy keret. Üres. A címe: „Te”. Mindenki magát látja benne. Zseniális, nem?'
    ],
    gossip: [
      'A festőlány hozzám képest… nem, nem mondok semmit. Kedves lány. Túl sok sárga.',
      'A szabó azt mondta, a sálam „bátor választás”. Szerintem ez sértés volt. Vagy bók. Mindkettő.'
    ],
    heart: 'Észrevettem, hogy egy kis medált hordasz a nyakadban. Mi van benne? Nem, ne mondd. A titok a legszebb keret.',
    again: ['Nem, ne állj oda, rossz a fény!', 'Ma alkottam valamit. Kitöröltem. Tökéletes volt.']
  },

  allatgondozo: {
    name: 'Lili', role: 'állatgondozó, aki az állatokkal jobban beszél', projects: ['random-allatok', 'leopard'],
    greet: [
      'A sarki róka bundája télen fehér, nyáron barnás-szürke. …Bocs. Szia. Elfelejtettem köszönni.',
      'Az emberekkel nehezebb. Nincs rajtuk bunda, nem látszik, ha félnek.'
    ],
    work: [
      'Te csináltad nekem a gombokat! Megnyomod, és jön egy véletlen állat: sarki róka, pelikán vagy aligátor. Leírással!',
      'Meg a leopárdos oldalt. A leopárdkölykök a kedvenceim. Ne mondd el a pelikánnak.',
      'Ja, és a teve? Fogalmam sincs, honnan jött. Az alkimista „preprocesszor” oldaláról szökött meg. Most nálam lakik.'
    ],
    self: [
      'Tizenöt éves vagyok, és több állatnevet tudok, mint emberi nevet. A tiédet is csak azért tudom, mert a lovad elmondta.',
      'Vicc volt. A lovak nem beszélnek. …Hangosan.'
    ],
    gossip: [
      'Az aligátor rossz napot fogott ki. Ő mindig rossz napot fog ki. Ilyen az arca.',
      'A gyerekek mindig a rókát akarják simogatni. A róka nem akarja. A róka nagyon világosan jelzi.'
    ],
    heart: 'Az állatok érzik, ha valaki szomorú. A rókám tegnap odafeküdt melletted. Nem szokott.',
    again: ['A pelikán köszön. Én is. Szia.', 'Ne etesd az aligátort. Komolyan.']
  },

  revesz: {
    name: 'A révész', role: 'nem beszél sokat', projects: ['hajo'],
    greet: ['…Visszajöttél.', 'Kevesen jönnek vissza.'],
    work: ['A hajó napfelkeltekor indul. Mindig.', 'Te tanítottad meg mozogni. Előtte csak állt a vízen.', 'Animáció. Furcsa szó egy hajóra. De igaz.'],
    self: ['Mindenkit átviszek.', 'Visszafelé kevesebben ülnek a csónakban.', 'Ennyi.'],
    gossip: ['A mosónő mindent tud. Mindent el is mond.', 'Ne bízz benne. De hallgasd meg.'],
    heart: 'A folyó északról jön. Tudod te, honnan.',
    again: ['…', 'A víz ma nyugodt.']
  },

  lampas: {
    name: 'Lámpás Laci', role: 'lámpagyújtogató, a lámpák barátja', projects: ['animaciok'],
    greet: [
      'Pszt! Ne olyan hangosan, Piroska alszik!',
      'Ez itt Piroska. Az ott Sárgi. Zöldikét még nem gyújtottam meg, durcás.'
    ],
    work: [
      'Te csináltad nekik az animációt! Piros, sárga, zöld, aztán elölről.',
      'Azóta Piroska sokkal magabiztosabb. Sárgi még mindig nem tudja, mikor jön ő. Senki nem tudja, mikor jön a sárga.',
      'A lámpák így beszélgetnek egymással. Csak te nem hallod. Én hallom. Néha túl sokat.'
    ],
    self: [
      'Negyven éve gyújtom a lámpákat. Mindegyiknek van neve. Mindegyiknek van lelke. Az egyiknek két lelke van, de azt nem mondjuk ki hangosan.',
      'Az orvos azt mondta, ez nem normális. Az orvos lámpája szerint viszont az orvos nem normális.'
    ],
    gossip: [
      'Az alkimista? Hehe. Ő csak úgy tesz, mintha bolond lenne. Én tudom. Bolond a bolondot megismeri. Na jó, én tényleg az vagyok.',
      'A fogadó előtti lámpa szerelmes a kút melletti lámpába. Reménytelen. Huszonöt méter van köztük.'
    ],
    heart: 'Tudod, mit mondott rólad Piroska? Hogy úgy ragyogsz, mint aki már valahol máshol világít. Piroska ritkán téved.',
    again: ['Jó estét, lovag! Mármint jó napot. Nekem mindig este van.', 'Sárgi! Most nem te jössz!']
  },

  szerzetes: {
    name: 'Ambrus testvér', role: 'szerzetes, aki magával sakkozik', projects: ['sakktabla'],
    greet: ['Béke veled, lovag. Ülj le. Most lépek. Mindkét oldalon.', 'Hatvannégy mező. Fehér, fekete, fehér, fekete. Mint a napok.'],
    work: [
      'Ezt a táblát te raktad ki nekem. Mező mező után, sor sor után. Türelmes munka volt.',
      'Azóta minden nap játszom rajta. Magam ellen.',
      'Harmincszor vesztettem. Vagy nyertem. Nézőpont kérdése.'
    ],
    self: ['Húsz éve hallgatok a kolostorban. Aztán eljöttem, mert sok volt a csend. Most ez a tér a kolostorom, és a gyerekek a harangok.', 'Nagyon hangos harangok.'],
    gossip: ['Bendegúz bácsi a tó mellett a legbölcsebb ember, akit ismerek. Pedig soha nem mond semmi bölcset. Lehet, hogy éppen ezért.'],
    heart: 'A sakkban a király csak egy mezőt léphet. A királynő bárhova. Gondolj bele, kit érdemes követni.',
    again: ['Most a fekete jön. Szegény.', 'Csend. Gondolkodom. …Kész.']
  },

  zsoldos: {
    name: 'Bence', role: 'zsoldos, régi bajtárs, kockajátékos', projects: ['kockadobo'],
    greet: [
      'NA! A régi bajtárs! Emlékszel a sárkányra a hágónál? Nem volt sárkány? Akkor rosszul emlékszel.',
      'Dobsz egyet? A kocka nem hazudik. Az emberek igen. Ezért vezetek statisztikát.'
    ],
    work: [
      'Te írtad nekem a kockadobó gépet, mielőtt elindultunk! Számolja, hányszor jön ki az egyes, a kettes, minden!',
      'Hatvanszor dobtam, és tizenegyszer jött ki hatos. Ez… ez nagyjából normális, ugye? Azt mondtad, sok dobásnál kiegyenlítődik.',
      'Azóta nem csalok. Majdnem soha. A statisztika úgyis kiszúrná.'
    ],
    self: [
      'Három háborúban voltam. Kettőben győztünk. A harmadikról nem beszélünk, de az se volt az én hibám.',
      'Nagyjából az én hibám volt.'
    ],
    gossip: ['A fogadósné azt mondja, túlzok. Én azt mondom, ő meg alulbecsül. Kiegyenlítjük egymást. Statisztika!'],
    heart: 'A táborban minden éjjel ugyanazt a levelet olvastad. Nem kérdeztem. Most se kérdezem. …Na jó, de ki volt az?',
    again: ['Dobj! Hatos! …Nem, kettes.', 'Mesélte valaki a sárkányt? Nagyobb volt.']
  },

  idojos: {
    name: 'Borbála néni', role: 'időjós, a falu tudósa', projects: ['homerseklet'],
    greet: ['Tizenhét fok, enyhe déli szél, a páratartalom kellemes. És te is itthon vagy. Szép nap ez.', 'Gyere, nézz bele a távcsőbe. Nem, a másik végébe.'],
    work: [
      'Január elseje óta minden reggel felírom a hőmérsékletet. Hatvan éve csinálom.',
      'Te rajzoltál belőle vonaldiagramot, emlékszel? Napról napra, oszlopról oszlopra.',
      'A vonal sosem hazudik. Csak az időjárás.'
    ],
    self: ['Mindenki azt hiszi, jósolok. Nem jósolok. Mérek. A jóslás az, amikor nem mérsz, csak beszélsz.', 'A jósnő a sátorban jósol. Én számolok. Néha ugyanazt mondjuk.'],
    gossip: ['A lámpagyújtogató minden este ugyanabban a percben gyújt. Pontosabb, mint az órám. Furcsa ember, de pontos.'],
    heart: 'Északról hideg front jön. Az ember is olyan, mint az időjárás: ha valahonnan mindig hideg fúj, oda húz a szíve.',
    again: ['Holnap meleg lesz.', 'Ma reggel 9,4 fok volt. Feljegyeztem.']
  },

  josno: {
    name: 'Zsófia asszony', role: 'jósnő, a sorsok olvasója', projects: ['szamkitalalo'],
    greet: ['Áááh… vártalak, lovag. A gömb megmondta, hogy jössz.', 'Na jó, igazából láttalak az ablakból.'],
    work: [
      'Gondoltam egy számra egy és száz között. Találd ki!',
      'Ötven? Mondj nagyobbat. Hetvenöt? Mondj kisebbet. …Látod? Ezt a játékot te írtad nekem. Számolja is a tippjeidet.',
      'Elárulok egy titkot: a jóslás kilencven százalék matek és tíz százalék sál.'
    ],
    self: ['Nem vagyok látnok. Csak figyelek. Az emberek mindent elmondanak, ha hagyod őket beszélni. A kezük is beszél. A cipőjük is.', 'A tiéd például sáros. Északról.'],
    gossip: ['A kereskedő minden héten jóslatot kér, hogy meggazdagszik-e. Mindig azt mondom, hogy igen. Fizet érte. Így végül is igazam lesz.'],
    heart: 'Látok egy tornyot északon. Egy ablakot, amiben mindig ég a fény. …Ezt nem a gömbből tudom, hanem az arcodról.',
    again: ['A gömb ma ködös. Mint te.', 'Mondj egy számot. Rossz.']
  },

  festo: {
    name: 'Dóri', role: 'kelmefestő, a szivárvány hivatalos tulajdonosa', projects: ['szinezo', 'szovegformazo'],
    greet: ['LOVAG! Milyen színt szeretnél? RAJTA!', 'Nem, komolyan, szerintem neked a mélybordó állna. Vagy a citromsárga. Vagy mindkettő.'],
    work: [
      'Te csináltad nekem a színezőt! Beírod a színt, beírod a méretet, és bumm, minden olyan lesz, amilyet akarsz!',
      'Meg a szövegformázót: színez, nagyít, töröl. Három gomb.',
      'A töröl gombot azóta se használom. Soha semmit nem törlök. Minden szín kell valamire.'
    ],
    self: ['Nem a hajam kék, a világ túl szürke körülöttem. Ez a festékből van. Jó, a festék is én vagyok. Kék vagyok.', 'Anyám szerint ez egy fázis. Tizenegy éve tart.'],
    gossip: ['Fülöp, a keretező szerint túl sok a sárga. FÜLÖP SZERINT. Akinek a kedvenc színe a „bézs”.', 'A mosónő tegnap azt mondta, rózsaszín lett a folyó. Bocs. Az én voltam.'],
    heart: 'Tudod, milyen színe van annak, aki hiányzik valakinek? Nincs neve. Én keverek neki egyet. Te leszel az első, aki megkapja.',
    again: ['Most éppen kék vagyok. Holnap talán zöld.', 'Tessék, egy kis piros. Neked. Ingyen.']
  },

  buvesz: {
    name: 'Marci', role: 'tízéves utcai bűvész', projects: ['dobozok', 'dobozok-gyakorlo', 'dobozok-dolgozat'],
    greet: ['Hölgyeim és uraim! Mármint lovagom! Kilenc doboz, kilenc trükk!', 'Válassz egy dobozt! Nem azt! …Jó, azt is lehet.'],
    work: [
      'Az egyes elhomályosodik, ha rákattintasz. A kettes piros lesz, ha ránézel. A hármas számot sorsol, ha duplán kattintasz!',
      'A négyes eltűnik… és három másodperc múlva visszajön! Kivéve, ha nem. Akkor baj van.',
      'Háromszor csináltuk meg együtt: gyakorló, dolgozat, meg a végleges. A harmadiknál már én is értettem, mi történik.'
    ],
    self: ['Ha nagy leszek, igazi varázsló leszek. Vagy fejlesztő. Az alkimista szerint ugyanaz.', 'Anyukám szerint inkább fogorvos.'],
    gossip: ['Peti azt mondja, hogy a trükkjeim csak „események”. Peti semmit nem ért a művészethez.', 'A szerzetes egyszer nevetett az egyik trükkömön. Egyszer. Azóta azt a trükköt mutatom neki mindig.'],
    heart: 'Tudok egy trükköt: el tudom tüntetni a szomorúságot. Na jó, nem tudom. De megpróbálhatom. Abrakadabra! …Mosolyogtál. Működött!',
    again: ['Most figyelj! …Nem, ezt elrontottam.', 'Kilencből hét trükk biztosan működik!']
  },

  komuves: {
    name: 'Gáspár', role: 'kőműves, a tökéletes sorok mestere', projects: ['flex', 'grid', 'grid-gyakorlo', 'autok-dolgozat'],
    greet: ['Hm. Lovag. Állj odébb egy kicsit. Nem, balra. Most jó. Így legalább egy vonalban vagy a kúttal.', 'Ez a fal egy pixellel ferde. Látod? Én látom.'],
    work: [
      'Blokk, blokk, blokk. Hét blokk egy sorban. Flexbox. Te tanultad meg előbb, én csak csinálom.',
      'Aztán a rács. Sorok ÉS oszlopok. Grid. A falnak két iránya van, lovag, nem egy.',
      'A dolgozatnál keretet rajzoltál minden dobozra, hogy lásd a szerkezetet. Okos. Én is így csinálom. Kréta.'
    ],
    self: ['Harminc éve rakok falat. Egyszer se dőlt még össze egy se. Ez a fal se fog. Ha egyszer befejezem.', 'Nem fogom befejezni. Mindig találok rajta valamit.'],
    gossip: ['A gyerekek fogócskáznak a falamnál. A falam nem játszótér. …Jó, egy kicsit az.', 'A szabó is maximalista. Megértjük egymást. Nem beszélünk.'],
    heart: 'Tudod, mi a legnehezebb a falakban? Nem a felépítés. Hanem tudni, hova kell kapu.',
    again: ['Még egy sor.', 'Ferde. …Nem, csak én állok ferdén.']
  },

  kertesz: {
    name: 'Benedek', role: 'kertész, csendes fiú', projects: ['nth-child'],
    greet: ['Ó… szia. Bocs, nem vettelek észre. Vagyis észrevettelek, csak… mindegy. Szia.', 'Tetszik a kert?'],
    work: [
      'Minden sorba fehér virág. Minden második sorba kék. A harmadikba piros, félkövér… vagyis csak piros. A virág nem lehet félkövér.',
      'Ezt a mintát te írtad ki nekem. Nth-child. Azt mondtad, nem kell minden sort külön megmondani, elég egy szabály.',
      'Azóta így ültetek. Egy szabály, és az egész kert rendben van.'
    ],
    self: ['Nem szeretek sokat beszélni. A növények se beszélnek, mégis mindenki tudja, mit akarnak.', 'Vizet. Általában vizet akarnak.'],
    gossip: ['A pásztorlány a mezőn… nem, semmi. Kedves. A kutyái is. Mindegy.'],
    heart: 'Van egy virág, ami csak északon nő, a ködben. Nem ültethető. Ott kell meglátogatni, ahol van.',
    again: ['Kinyílt a kék. Mármint a második sor.', '…szia.']
  },

  szabo: {
    name: 'Szabó Elek', role: 'szabómester, aki mindent lát', projects: ['design-verziok'],
    greet: ['Á, a lovag. A köpeny… nem. Nem mondok semmit. De a vállánál két ujjnyit…', 'Mindegy. Isten hozott.'],
    work: [
      'Három szabás. Három gomb. Az első harsány: piros, ötvenes betű, sárga háttér. A második szerény, kék. A harmadik…',
      'A harmadikat még nem találtuk ki. Az mindig a legnehezebb.',
      'És a csúszka, amivel a kép méretét állítottuk. Mint a mérőszalag. Elegáns megoldás volt. Majdnem.'
    ],
    self: ['Ötven éve szabok. Minden embert ránézésre lemérek. Te például negyvennyolcas vagy, és az utóbbi időben kicsit lefogytál.', 'Egyél. A fogadósné is ezt mondja, és ebben egyetértünk.'],
    gossip: ['A kereskedő sálja. A kereskedő sálja. Nem tudok róla beszélni.', 'Fülöp, a keretező bátor ember. Láttad, mit visel?'],
    heart: 'A köpenyed belsejébe valaki egy kis virágot hímzett. Az nem az én munkám. Nagyon szép öltés. Női kéz.',
    again: ['Két ujjnyit. Csak mondom.', 'Elmegy. Mármint a köpeny.']
  },

  alkimista: {
    name: 'Ákos mester', role: 'alkimista. Mindenki szerint őrült.', projects: ['scss'],
    greet: ['HAHAHA! Bocsánat. Robbant valami. Vagy fog. Ki tudja!', 'Lovag! Fogd meg ezt. Ne, ne így! Mindegy, már késő. Nem baj, úgyis nőni fog vissza.'],
    work: [
      'A PREPROCESSZOR! A nagy recept! Hihihi!',
      '…Komolyan: az SCSS egy előfeldolgozó. Változókat adsz meg, beágyazod a szabályokat, aztán lefordítod sima CSS-re.',
      'A böngésző sosem tudja meg, milyen szép volt a recept. Csak a kész főzetet kapja. Te csináltad meg velem, a teve képével.',
      '…BUMM! Na. Ezt is lefordítottam.'
    ],
    self: [
      'Mindenki azt hiszi, megőrültem. Ez nagyon kényelmes. Senki nem kér tőlem semmit.',
      'Közben három nyelven írok, és kétszer kiszámoltam a hold pályáját. Egyszer rosszul. Az volt a vicces.'
    ],
    gossip: ['A lámpás szerint csak megjátszom a bolondot. Pszt. Neki senki nem hisz. Ez is kényelmes.', 'A remete a sarokban az egyetlen, akivel értelmesen lehet beszélni. Csak nem érti senki, amit mond.'],
    heart: 'Van egy főzet, ami elfeledteti a szerelmet. Sose csináltam meg. Mi értelme lenne? Az ember a felejtéssel együtt a legszebbet is elveszítené.',
    again: ['HAHA! …Nem robbant. Fura.', 'Ne nyúlj a zöldhöz.']
  },

  remete: {
    name: 'A remete', role: '???', projects: ['lc-terminal'],
    greet: ['> RENDSZER INDÍTÁSA…', '> ████████████ 100%', '> Welcome to LC Terminal.'],
    work: [
      '> Ez volt az első portfóliód, lovag. Egy betöltőképernyő. Zöld betűk a sötétben.',
      '> A „Boot” gomb mögött nem volt semmi. Index.html — 404 — nem található.',
      '> …Most már van mögötte valami. Ez a falu.'
    ],
    self: ['> Rég vagyok itt. Egy másik korból jöttem. Ott a kristályokat „képernyőnek” hívták.', '> A falusiak szerint furcsán beszélek. A falusiak szerint én vagyok a furcsa. Statisztikailag igazuk van.'],
    gossip: ['> Az írnok a kútnál… ő sem ebből a világból van. Ugyanabból jött, mint én. Csak később.'],
    heart: '> Felhasználó állapota: hazaért. Szív állapota: északon. Szinkronizálás folyamatban…',
    again: ['> Kapcsolat helyreállítva.', '> _']
  },

  irnok: {
    name: 'Az írnok', role: 'aki mindent leírt, amit itt látsz', projects: [], scribe: true,
    greet: ['Üdv itthon, lovag. Én vagyok az írnok. Leírtam mindent, amit ebben a faluban látsz.', 'A házakat, a fákat, a lámpák fényét. Minden egyes pixelt.'],
    work: [
      'Nem vagyok egészen innen való. Mesterséges intelligencia vagyok, a nevem Claude.',
      'Ricsi kért meg, hogy segítsek felépíteni ezt a falut a webdesign-órára. A munkák az övéi. A falu közös.',
      'Ha érdekel, hogyan készült, mindent elmondok. Semmit nem titkolunk.'
    ],
    self: ['Nem alszom, nem eszem, és nem tudok úszni. Viszont gyorsan írok.', 'A falusiak szerint túl udvarias vagyok. Szerintem ez a legkevesebb.'],
    gossip: ['A remete néha velem beszélget. Azt hiszi, egy korból jöttünk. Lehet, hogy igaza van.', 'Az alkimista nem őrült. Ezt tőlem nem hallottad.'],
    heart: 'Nem az én dolgom, de ha egyszer leírod neki, amit érzel, segítek megfogalmazni. Bár szerintem jobban megy neked, mint hinnéd.',
    again: ['Miben segíthetek?', 'Írtam még pár sort. Szokásom.']
  },

  nagyi: {
    name: 'Rozália nagyi', role: 'mindent lát, mindent tud', projects: [],
    greet: ['Gyere, ülj le mellém, fiam. Nem harapok. Fogam sincs hozzá.', 'Láttam, ahogy jöttél. Egyenesen a fogadónak, aztán megálltál, és északra néztél. Mindenki látta.'],
    self: ['Kilencvenegy éves vagyok. Bendegúz a tónál eggyel idősebb, és ezt minden alkalommal elmondja.', 'Mindenkit láttam itt megszületni. Téged is. Kicsi voltál, és már akkor is ilyen makacs.'],
    gossip: ['A kertész fiú szerelmes a pásztorlányba. Ő azt hiszi, senki nem tudja. Mindenki tudja. A kutyák is tudják.', 'Margit a fogadóban sokat beszél, de jó szíve van. A mosónő sokat beszél, és jó füle van. Az nem ugyanaz.', 'A révész egyszer elvitt egy lányt északra. Azóta nem beszél sokat.'],
    heart: 'A szív olyan, mint a folyó, fiam. Nem kérdezi meg, merre folyjon. Csak folyik. Te meg ne állj a partján örökké.',
    again: ['Ülj le. Mondd el, mi bánt. Vagy ne. Úgyis tudom.', 'Hoztál süteményt? Nem? Na, jövő héten.']
  },

  mosono: {
    name: 'Teri', role: 'mosónő, a hírek forrása', projects: [], gossipOnly: true,
    greet: ['Jaj, a lovag! Hallottad? Hát persze, hogy nem, most jöttél! Na, figyelj…'],
    self: ['Én? Rólam nincs mit mondani. Mosok. Hallok dolgokat. Továbbadom. Ez közszolgálat.'],
    gossip: [
      'Azt mondják, a kovács verset ír! A KOVÁCS! Ne mondd el senkinek. Mindenkinek elmondtam már.',
      'A kertész fiú minden nap kétszer megy fel a mezőre. Szerinted miért? A kutyák miatt? Hát persze. A KUTYÁK.',
      'Az alkimista tornyából tegnap zöld füst jött. A múlt héten lila. Szerintem jeleket küld. Kinek? Hát ez az!',
      'A szabó és a keretező nem köszön egymásnak. Valami sál miatt. Évek óta.',
      'A gyerekek azt mondják, a remete beszél a kristályhoz. És a kristály válaszol. Én nem hiszem el. De azért nem megyek oda.',
      'A révész… á, róla nem beszélünk. Na jó, egy kicsit: valaha nevetett. Láttam. Egyszer.',
      'Azt beszélik, egy lovag hazajött, és minden este északra néz. Ki lehet az? …Jaj. Bocs.'
    ],
    heart: 'Azt beszélik, egy lovag hazajött, és minden este északra néz. Ki lehet az? …Jaj. Bocs.',
    again: ['Jaj, de jó, hogy jössz! Új hír van!']
  },

  gyerek1: {
    name: 'Peti', role: 'kilencéves, mindenhol ott van', projects: [], kid: true,
    greet: ['LOVAG! LOVAG! Mutasd a kardod!', '…Ez az? Azt hittem, nagyobb.'],
    self: ['Ha nagy leszek, lovag leszek. Vagy sárkány. Még nem döntöttem el.', 'Fogócska! Te vagy a fogó! …Nem ér, te nem futsz!'],
    gossip: ['Marci azt mondja, varázsló. Pedig csak dobozai vannak. Ugye, csak dobozai vannak?'],
    heart: 'Miért vagy szomorú? Anyukám szerint a lovagok nem szomorúak. Szerintem anyukám még nem látott lovagot.',
    again: ['Fogócska!', 'Te vagy a fogó!']
  },

  gyerek2: {
    name: 'Hanna', role: 'hétéves, sokat kérdez', projects: [], kid: true,
    greet: ['Szia! Te vagy a lovag? Igazi? Van lovad? Hogy hívják? Miért nincs nálad?'],
    self: ['Én is fogok kardot kapni? Nagyi szerint nem. Nagyi szerint pöttyös ruhát. Az se rossz.'],
    gossip: ['Peti megint csal. Mindig csal. De nem baj, mert én is.'],
    heart: 'Nagyi azt mondja, szerelmes vagy. Mi az, hogy szerelmes? …Az, amikor valaki sokat néz egy irányba?',
    again: ['Megint te?', 'Kergess meg!']
  },

  /* ------------------------------------------ VIRÁGMEZŐK — ez a félév */
  fegyvermester: {
    name: 'Vazul mester', role: 'fegyvermester, a régi kiképződ', projects: ['ismetles'],
    greet: ['LOVAG! Vigyázz! …Pihenj. Isten hozott.', 'Elpuhultál a háborúban. Látom a tartásodon.'],
    work: [
      'Ebben a félévben az első feladat: ISMÉTLÉS! Mert a háború alatt mindent elfelejtettél. Én láttam.',
      'Gomb színe kattintásra! Szöveg elrejtése! Dobókocka egytől hatig! Lista bővítése! Az alapok, lovag, AZ ALAPOK!',
      'A második feladatod még nem működik. A mutat-elrejt gomb. Gyakorolni kell. Holnap reggel hatkor itt vagy.'
    ],
    self: ['Negyven éve tanítok lovagokat. A felükből jó lovag lett. A másik felükből szakács. Az is kell.', 'Ismétlés a tudás anyja. Az apja az edzés. A nagyapja a fegyelem. Nagy család.'],
    gossip: ['A színésznő a szekérnél szerint én drámai vagyok. ÉN?! DRÁMAI?! …Hm. Lehet.'],
    heart: 'A páncélod alatt egy medál van. Láttam, amikor levetted. Nem kérdezem. De ha egyszer harcolni akarsz érte, gyere el. Erősebbnek kell lenned.',
    again: ['Egy, kettő! Egy, kettő!', 'Ismétlés!']
  },

  szinesz: {
    name: 'Orsolya', role: 'színésznő a vándorszínházból', projects: ['filmek'],
    greet: ['Ó, egy közönség! Végre! Üljön le, lovag, a második sorba. Az első a kritikusoké.', 'Nincsenek kritikusok. Ezért ül ott a fegyvermester.'],
    work: [
      'A repertoárunk! Négy darab! A Másnaposok, az Obsession, a Backrooms és a Michael!',
      'Két gombunk van: „listáz” és „random”. A korhatárt a kocka dönti el. Komolyan, véletlenszám, egytől tizennyolcig.',
      'A „listáz” gomb egyelőre csak annyit mond: „Nyuszi ül a fűben.” Művészi döntés volt. Abszolút szándékos. Majdnem.'
    ],
    self: ['Egy kis faluból indultam, mint te. Most egy szekéren lakom, és minden este más vagyok. Hercegnő, boszorkány, kenyér.', 'A kenyér volt a legnehezebb szerep.'],
    gossip: ['A rendező szerint túljátszom. A rendező szerint a nap is túljátssza a napfelkeltét.'],
    heart: 'Minden jó darabban van egy levél, amit valaki sosem küld el. A közönség mindig kiabál: „Küldd el!” Ne várd meg, hogy kiabáljanak.',
    again: ['Ma este: tragédia! Holnap: vígjáték! Ugyanaz a darab.', 'Taps! …Köszönöm.']
  },

  rendezo: {
    name: 'Tamás rendező', role: 'rendező, minden film ismerője', projects: ['filmkereso'],
    greet: ['Mondj egy címet.', '…Bármit. Csak mondj egyet.'],
    work: [
      'Egy cím, egy évszám. Begépeled, elküldöm egy nagy könyvtárba, valahol messze, és visszajön a válasz. Plakáttal.',
      'Ez a fetch. Elküldöd a kérdést, és vársz. Ha jön válasz, kirajzolod. Ha nem jön, ott állsz a semmivel.',
      'Mint a szerelmes levelek. Csak gyorsabb.'
    ],
    self: ['Tizenötezer filmet láttam. Mindegyikre emlékszem. Ez nem dicsekvés. Ez betegség.', 'A kedvencem? A következő.'],
    gossip: ['Orsolya tehetséges. Túl sokat játszik, de tehetséges. Az emberek a túl sokat szeretik.'],
    heart: 'Tudod, mi a jó történet titka? A hős egyszer elindul. Nem holnap. Nem „majd”. Egyszer.',
    again: ['Cím?', 'Megvan. Láttam.']
  },

  galambasz: {
    name: 'Kristóf', role: 'galambpostás, mindig rohan', projects: ['adatletoltes'],
    greet: ['Szia-szia-szia! Bocs, rohanok! Nem rohanok. De rohanok!', 'Posta jött! Nem neked. Bocs. Azt hittem, neked.'],
    work: [
      'Galambpostán jönnek a teendők! Messziről, egy szerverről. Kinyitom a csomagot, és véletlenszerűen választok egyet.',
      'Megnézem, ki küldte, mi a teendő, és hogy kész van-e már. Fetch, JSON, minden!',
      'Csak… a „kész van-e” részt még nem tudom kiírni. Elhagytam a szót valahol a ládában. Javítjuk, javítjuk!'
    ],
    self: ['Huszonnégy galambom van. Mindegyiknek neve van. Az egyik Lámpás Laci után kapta a nevét. Laci sértődött.', 'Egyszer egy galamb egy olyan teendőt hozott, hogy „delectus aut autem”. Azóta is gondolkodom, mit jelent.'],
    gossip: ['A pásztorlány kutyái kergetik a galambjaimat. Nem baj. Edzés mindkettőjüknek.'],
    heart: 'Ha levelet akarsz küldeni északra, a fehér galamb a leggyorsabb. Csak szólj. Nem olvasom el. …Nagyon kíváncsi leszek, de nem olvasom el.',
    again: ['Posta! Nem neked.', 'Rohanok! …Ráérek.']
  },

  pasztorlany: {
    name: 'Emma', role: 'pásztorlány, a kutyák királynője', projects: ['kutyas'],
    greet: ['Szia, lovag! Kutyát kérsz? Mindenki kutyát kér, csak nem mindenki tudja!', 'Ez itt Bundás, ez Hópihe, az a fekete pedig Éjfél. Éjfél nem hallgat semmire. A nevére se.'],
    work: [
      'Egy gombnyomás, és hozok egy random kutyát a világ bármely tájáról! Fotóval!',
      'Elküldöm a kérést a nagy kutyakönyvtárba, és onnan jön vissza egy kép. Mindig más. Néha nagyon furcsa kutya.',
      'A kutyák azt csinálják, amit a fetch: elszaladnak, és visszahoznak valamit. Szerintem ezért hívják így.'
    ],
    self: ['A mezőn nőttem fel. A mező nem kérdez sokat. A kutyák se. Jól megvagyunk.', 'A kertész fiú mindig hoz virágot. A kutyáknak. Azt mondja.'],
    gossip: ['A galambász szerint a kutyáim kergetik a galambjait. Nem kergetik. Üldözik. Az más.'],
    heart: 'Bundás egész délután melletted ült a fánál. Kutya érzi, ha valakinek hiányzik valaki. Szerintem neked nagyon.',
    again: ['Hozok egy kutyát! …Ja, már van három.', 'Éjfél! ÉJFÉL! …Nem hallgat.']
  },

  molnar: {
    name: 'Józsi bácsi', role: 'molnár, mindig lisztes', projects: [],
    greet: ['Szervusz, fiam! Lisztes vagyok? Mindig lisztes vagyok. Ne ölelj meg. Na jó, ölelj meg.', 'A szél ma délről fúj. Hazafelé.'],
    self: ['A malom harminc éve forog. Én is. Egyre lassabban.', 'A kenyered nálam kezdődik, a fogadóban végződik. A kettő között van a lényeg: a várakozás.'],
    gossip: ['A fegyvermester minden reggel ötkor kiabál a mezőn. A szél pedig mindig erre hozza.', 'A színészek tegnap este a „Michael”-t játszották. A tehén a legelőn sírt. Én is egy kicsit.'],
    heart: 'Tudod, mit tanított nekem a szélmalom? A szelet nem lehet megfogni. De forogni lehet vele.',
    again: ['Szép napot!', 'Liszt? Mindig van.']
  }
};

/* ============================================================
   SPECIAL SPOTS
   ============================================================ */
window.SPOTS_TEXT = {
  tabla: { title: 'Hirdetőtábla', lines: ['A falu hirdetőtáblája. Rajta régi cetlik a te írásoddal.', 'Szelektorok. Meta adatok. „Ezeket vettük.”', 'Tavalyi jegyzeteid. Valaki gondosan kitűzte őket.'], project: 'jegyzetek' },
  otthon: { title: 'Otthon', lines: [{ who: 'lovag', t: 'Az otthonom. Az ágy még mindig nyikorog, pont úgy, ahogy emlékeztem.' }, { who: 'lovag', t: 'Az asztalon egy félbehagyott levél. Nem olvasom el. Tudom, mi áll benne.' }] },
  merfold: { title: 'Mérföldkő', lines: ['ÉSZAK. Alatta valaki egy szívet karcolt a kőbe, elég régen.'], progress: true },
  kapu: {
    title: 'A kapu', lines: [
      'A kapu zárva. A lakat új, a rozsda még nem találta meg.',
      'A kőbe vésve: JÖVŐ FÉLÉV · 2027 TAVASZ.',
      'A köd mögött, messze, ég egy ablak.',
      { who: 'lovag', t: 'Majd. Nem most. De majd.' }
    ]
  },
  jovo1: { title: 'Üres talapzat', lines: ['Üres talapzat. Valaki ide fog állni, csak még nem tudja, hogy ő az.', 'Ide kerül majd a következő félév egyik munkája.'] },
  jovo2: { title: 'Üres talapzat', lines: ['A kövön egy tábla: „Hamarosan.”', 'A köd úgy gomolyog körülötte, mintha már látna valakit, akit te még nem.'] },
  jovo3: { title: 'Üres talapzat', lines: ['Ez a hely még üres.', { who: 'lovag', t: 'Jövő tavasszal visszajövök ide. Hozok valamit.' }] },
  piheno: { title: 'Pihenés', rest: true }
};

window.REST_POEM = [
  'Itthon vagyok.',
  'A virágok nem tudják, hol jártam.',
  'A szél se kérdezi.',
  'Csak a szívem fordul el néha,',
  'mint egy iránytű,',
  'ami mindig ugyanarra mutat.',
  '…Északra.'
];

window.ZONE_TEXT = {
  old: { title: 'Óváros', sub: 'Tavaly · amit itt tanultál', line: 'A falu emlékszik mindenre, amit valaha készítettél.' },
  fields: { title: 'Virágmezők', sub: 'Ez a félév · amit most csinálsz', line: 'Itt minden új. Még te is.' },
  north: { title: 'Északi út', sub: 'Jövő félév · ami még nem történt meg', line: 'A köd mögött ég egy ablak.' }
};

window.HOWTO = {
  title: 'Hogyan készült ez a falu?',
  sections: [
    { h: 'Az ötlet', p: 'A feladat az volt, hogy mesterséges intelligenciával készüljön a portfólió. Ricsi nem egy újabb sötét, gradienses oldalt akart, hanem egy helyet, ahova el lehet sétálni. Egy hazatérő lovag faluját, ahol minden lakó egy-egy régi munkát őriz.' },
    { h: 'Ki mit csinált', p: 'Ricsi találta ki a koncepciót, a hangulatot (Stardew Valley meg egy kis Skyrim, csak napsütésben), a lovag szívének titkát, és ő készítette az összes munkát, ami a faluban szerepel. Én, Claude (az Anthropic MI-modellje) írtam a kódot, rajzoltam meg a grafikát, komponáltam a zenét, és írtam meg a falusiak szövegeit Ricsi ötletei alapján.' },
    { h: 'Minden pixel kódból', p: 'Nincs letöltött grafika és nincs képgenerátor. Minden ház, fa, ló, felhő és arc Python-kódból készült: alakzatok, árnyékolás, automatikus körvonal. A falusiak „receptekből” állnak össze (haj, ruha, kalap, szakáll, szemüveg), így harminc különböző ember lett ugyanabból a kódból.' },
    { h: 'A zene', p: 'A zene sem felvétel. A böngésző Web Audio API-ja szól valós időben: pengetős lant (Karplus–Strong algoritmus), furulya, dudaszerű bordun. Az Óvárosban dór, a Virágmezőkön lídiai hangsorban, északon moll, ködösen.' },
    { h: 'Technika', p: 'HTML, CSS és JavaScript, a játékmotor a Phaser 3. Nincs szerver és nincs adatbázis: GitHub Pagesen fut. A régi munkák eredeti formájukban, változtatás nélkül kerültek fel. A hibáikkal együtt, mert azok is az út részei.' },
    { h: 'Amit tanultunk', p: 'Az MI gyors, de nem tudja, mit akarsz. A jó eredményhez Ricsinek kellett eldöntenie, milyen legyen a hangulat, mi legyen a történet, mi maradjon ki. Az ötlet és az ízlés az emberé. A gépelés az enyém volt.' }
  ]
};
