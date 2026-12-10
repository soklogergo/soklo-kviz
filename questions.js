// A kérdésbank összefésülése: 3 nehézség × 3 humorszint × 100 kérdés = 900 kérdés
// Formátum a fájlokban: [kategória, kérdés, HELYES, helytelen, helytelen, VICCES]
const files = { easy: require('./kerdesek-konnyu'), medium: require('./kerdesek-kozepes'), hard: require('./kerdesek-nehez') };
const out = [];
for (const d of Object.keys(files)) {
  for (const h of ['low', 'mid', 'high']) {
    for (const [cat, q, ok, w1, w2, fun] of files[d][h] || []) out.push({ d, h, cat, q, ok, w1, w2, fun });
  }
}
module.exports = out;
