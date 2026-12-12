/**
 * Affianca la prova indipendente di 44.000 schemi in verifica-sudoku.ts.
 * Controlla la rete di sicurezza anche con una sorgente casuale bloccata
 * e misura le code di latenza delle fasce più impegnative.
 */
import assert from 'node:assert/strict';
import { rngConSeme } from '../src/engine/caso.ts';
import { blocchi, contaSoluzioni, contatori, corretta, fascia, genera, LIVELLO, riserva, risolvi, strada, type RoundSudoku } from '../src/games/sudoku/logica.ts';

function controlla(r: RoundSudoku, d: number) {
  const f = fascia(d);
  const griglia = r.soluzione.map((x, i) => r.date[i] ? x : 0);
  assert.equal(r.n, f.n);
  assert(corretta(r, r.soluzione));
  assert.equal(contaSoluzioni(r, griglia, r.segni), 1);
  if (f.riquadri) assert.equal(contaSoluzioni(r, griglia, r.segni, false), 2);
  if (r.segni.length) assert.equal(contaSoluzioni(r, griglia, []), 2);
  assert(LIVELLO[r.tecnica] >= f.min && LIVELLO[r.tecnica] <= f.max);
  assert(blocchi(r, griglia, r.segni) >= f.blocchi);
  const nuova = risolvi(r, griglia, r.segni, 2);
  assert.deepEqual(nuova?.griglia, r.soluzione);
  assert.deepEqual(strada(r), nuova, 'La strada conservata deve spiegare proprio la griglia mostrata');
}

for (let d = 0; d <= 10; d++) {
  for (const segni of [false, true]) {
    const probabilita = fascia(d).segni;
    if (segni ? probabilita === 0 : probabilita === 1) continue;
    const r = riserva(d, segni);
    assert.equal(r.segni.length > 0, segni);
    controlla(r, d);
  }
  for (const costante of [0, 0.5, 0.99999]) {
    const prima = contatori.tentativi;
    let estrazioni = 0;
    const r = genera(d, () => {
      if (++estrazioni > 100_000) assert.fail('Generazione senza limite');
      return costante;
    });
    assert(contatori.tentativi - prima <= 128);
    controlla(r, d);
  }
}
assert(contatori.ripieghi > 0, 'Esplorare anche il caso di emergenza');

const N = 500;
const ripieghi = contatori.ripieghi;
function riassunto(ms: number[]) {
  ms.sort((a, b) => a - b);
  return [0.5, 0.95, 0.99].map(q => ms[Math.ceil(q * N) - 1]!.toFixed(3)).join(' / ');
}
for (const d of [5, 7, 8, 9, 10]) {
  const tempi: number[] = [];
  const schemi = new Set<string>();
  for (let k = -100; k < N; k++) {
    const rng = rngConSeme(k);
    const inizio = performance.now();
    const r = genera(d, rng);
    if (k < 0) continue;
    tempi.push(performance.now() - inizio);
    const griglia = r.soluzione.map((x, i) => r.date[i] ? x : 0);
    schemi.add(JSON.stringify([griglia, r.segni]));
    if (k % 10 === 0) {
      controlla(r, d);
      assert.deepEqual(genera(d, rngConSeme(k)), r);
    }
  }
  assert(schemi.size >= 0.98 * N, 'Schemi troppo ripetitivi');
  console.log(`d${d} · ${schemi.size}/${N} schemi diversi · P50/P95/P99 in ms ${riassunto(tempi)}`);
}
assert.equal(contatori.ripieghi, ripieghi);
console.log('Riserve, riproducibilità e coerenza degli aiuti verificate.');
