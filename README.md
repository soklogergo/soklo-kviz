# Masterhouse kvíz – valós idejű, Kahoot-szerű játék

Node.js + Socket.IO szerver. Minden telefon a szerver órájához igazodik, így a kérdések, a visszaszámlálás és a ranglista mindenkinél egyszerre jelenik meg.

## Használat
- **Házigazda (master link):** `https://<a-te-címed>/host`. Itt állítod be a menetet: részt veszel-e, az időkorlátot (10–30 mp), a kérdések számát (5–100), a nehézséget, a humorszintet, a módot (egyéni / páros / hármas / két nagy csapat) és az anonim módot. A logóra kattintva a játékmester a beállításokhoz, a játékos a PIN-képernyőre jut vissza. Ezután jelenik meg a QR-kód és a PIN.
- **Játékosok:** beolvassák a QR-kódot (vagy a `https://<a-te-címed>` oldalon beírják a PIN-t), megadják a nevüket, csapatos módban csapatot választanak.
- A házigazda gombbal lép tovább: kérdés → helyes válasz → ranglista → következő kérdés. Anonim módban nincs menet közbeni visszajelzés és ranglista, a kérdések maguktól követik egymást, a sorrend a végén derül ki.
- Ha valakinek lezár a telefonja vagy újratölti az oldalt, automatikusan visszakerül a játékba.

## Helyi futtatás
```
npm install
npm start
```
A `/host` oldalon a QR-kód a gép helyi hálózati címére mutat, így az ugyanazon a Wi-Fi-n lévő telefonok tudnak csatlakozni.

## Online telepítés (pl. Render.com, ingyenes csomag)
1. Töltsd fel ezt a mappát egy GitHub-repóba.
2. Render → New → Web Service → válaszd ki a repót.
3. Build command: `npm install`, Start command: `npm start`.
4. Opcionális környezeti változók:
   - `HOST_KEY=valamiTitok` – ekkor a házigazda oldal csak így nyílik meg: `/host?key=valamiTitok`
   - `PUBLIC_URL=https://kviz.pelda.hu` – ha saját domaint használsz, a QR-kód erre mutat
Bármilyen Node 18+ tárhely megfelel, amely támogatja a WebSocketet (Railway, Fly.io, saját VPS). A játékok a memóriában élnek: újraindításkor a folyamatban lévő menet elveszik.

## Fájlok
- `kerdesek-konnyu.js`, `kerdesek-kozepes.js`, `kerdesek-nehez.js` – 900 kérdés (nehézségenként 3 × 100: visszafogott / közepes / magas humor), mindegyik 1 helyes, 2 helytelen és 1 vicces válasszal
- `questions.js` – összefésüli a három kérdésfájlt
- `server.js` – játéklogika, pontozás, időzítés
- `public/` – a felület (világos/sötét mód, `logo.png`)

Pontozás: a helyes válasz 500–1000 pontot ér a gyorsaságtól függően, plusz sorozatbónusz (legfeljebb +250). Csapatpontszám = a csapattagok átlaga, így a különböző létszámú csapatok is igazságosan versenyeznek.
