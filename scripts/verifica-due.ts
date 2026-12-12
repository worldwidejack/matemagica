import { vie } from '../src/giro/doppio.ts';
import assert from 'node:assert/strict';
import { ENIGMI, applica, combina, iniziali, soluzioni } from '../src/due/strade.ts';
import { passiMinimi } from '../src/games/bersaglio/logica.ts';
let contate = 0;
for (const enigma of ENIGMI) {
  const { meta, numeri } = enigma;
  assert.equal(passiMinimi(numeri, meta), 3);
  assert.notEqual(numeri.reduce((x, y) => x + y), meta);
  const t = iniziali(enigma);
  const strade = new Set<string>();
  for (const mosse of soluzioni(t, meta)) {
    const fine = mosse.reduce(applica, t);
    assert.equal(fine.length, 1);
    assert.equal(fine[0]!.n, meta);
    strade.add(fine[0]!.chiave);
  }
  assert(strade.size >= 3);
  for (const chiave of strade) {
    const alternativa = soluzioni(t, meta, chiave).next().value;
    assert(alternativa && alternativa[2].esito.chiave !== chiave);
  }
  const vere = [...vie(t,meta)];
  assert(vere.length>=2);
  for(const via of vere)assert.equal([...vie(t,meta,via.at(-1)!.esito)].length,vere.length-1);
  contate += vere.length;
}
const [a,b,c] = iniziali(ENIGMI[0]!);
assert.equal(combina(a!, '+', b!)!.chiave, combina(b!, '+', a!)!.chiave);
assert.equal(combina(c!, '+', combina(a!, '+', b!)!)!.chiave, combina(a!, '+', combina(c!, '+', b!)!)!.chiave);
assert.equal(combina(a!, '−', b!), null);
assert.equal(combina(b!, '÷', a!), null);
console.log('Due strade ·', ENIGMI.length, 'enigmi,', contate, 'soluzioni distinte, 3 mosse obbligatorie.');
