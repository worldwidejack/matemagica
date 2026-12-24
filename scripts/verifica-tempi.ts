import assert from 'node:assert/strict';
import { rngConSeme } from '../src/engine/caso.ts';
import { SENTIERO } from '../src/content/sentiero.ts';
import { genera as spazio, tempo as tSpazio } from '../src/games/spazio/logica.ts';
import { genera as confronto, tempo as tConfronto } from '../src/games/piu-grande/logica.ts';
import { genera as cubi, tempo as tCubi } from '../src/games/cubi/logica.ts';
import { genera as stima, tempo as tStima } from '../src/games/stima/logica.ts';
import { genera as catena, rivelazione } from '../src/games/catena/logica.ts';
import { genera as divisori, tempo as tDivisori } from '../src/games/divisori/logica.ts';
import { tempoCatena } from '../src/engine/tempi.ts';

const rng = rngConSeme(2412);
let casi = 0;
function verifica(prima: number, calcola: (n: number) => number) {
  const tempi = [0, 1, 2, 3, 10].map(calcola);
  assert.ok(tempi.every((ms, i) => Number.isSafeInteger(ms) && ms >= prima && ms <= 19000
    && (!i || ms <= tempi[i - 1]!)), String(tempi));
  assert.equal(tempi.at(-1), tempi[3]);
  casi++;
}
for (let j = 0; j <= 100; j++) {
  const d = j / 10;
  const s = spazio(d, rng);
  const obliqua = s.figure.some((f) => !['rettangolo', 'ortogonale'].includes(f.famiglia));
  verifica(Math.round(6000 + 350 * d) + (obliqua ? 500 : 0), (n) => tSpazio(s, d, n));
  const p = confronto(d, rng);
  verifica(Math.round(4500 + 300 * d) + (p.famiglia === 'divisione' ? 1500 : 0), (n) => tConfronto(d, p, n));
  const c = cubi(d, rng);
  verifica(Math.min(16000, 7000 + 350 * c.totale), (n) => tCubi(c, n));
  const t = stima(d, rng);
  const extra = { calcolo: 0, resto: 2500, 'miglia-km': 1200, 'km-miglia': 1200, 'c-f': 1800, 'f-c': 1800 };
  verifica(Math.round(4200 - 120 * d) + extra[t.famiglia], (n) => tStima(d, t, n));
  const r = divisori(d, rng);
  verifica(Math.round(6000 + 600 * d) + (r.n > 500 ? 1500 : 0), (n) => tDivisori(d, r, n));
  const a = catena(d, rng);
  assert.equal(rivelazione(a), a.msPasso * (a.passi.length + 1) + 250);
  verifica(4500, (n) => tempoCatena(a, d, n));
  verifica(Math.round(1150 - 50 * d), (n) => catena(d, rngConSeme(j + 1), n).msPasso);
}
assert.equal(tConfronto(0), 9000);
assert.equal(tStima(0), 8500);
assert.equal(tDivisori(0), 10000);
assert.equal(tSpazio(spazio(0, rng), 0), 10500);
assert.equal(SENTIERO.filter((l) => l.debutto).length, 16);
for (const l of SENTIERO.filter((l) => l.debutto)) assert.deepEqual(l.limiti, [0, 2.5]);
console.log(casi, 'casi temporali a cinque gradi di familiarità. Tutti i debutti in fascia 0–2,5.');
