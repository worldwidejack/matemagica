import assert from 'node:assert/strict';
import { iniziali } from '../src/due/strade.ts';
import {
  carica,
  CHIAVE_DOPPIO,
  prossima,
  riepilogo,
  riproduci,
  salva,
  verifica,
  vuota,
} from '../src/notturno/salvataggi.ts';
import { vie } from '../src/giro/doppio.ts';

const archivio = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => archivio.get(k) ?? null,
    setItem: (k: string, v: string) => archivio.set(k, v),
    removeItem: (k: string) => archivio.delete(k),
  },
});
const giorno = '2026-12-12';
const { g } = carica(giorno);
assert.deepEqual(g, { numeri: [8, 15, 5], meta: 115 });
const [una, due] = [...vie(iniziali(g), g.meta)].map((v) => v.map(({ i, j, op }) => ({ i, j, op })));
assert(una && due);
const s = { ...vuota(), mosse: una.slice(0, 1), segno: una[1]!.op, indice: una[1]!.i };
salva(giorno, s, 1);
assert.deepEqual(carica(giorno).partita, s);
assert.deepEqual(carica().partita, vuota());
assert.deepEqual(carica('2026-12-13').partita, vuota());
const f = { ...vuota(), vie: [una], bis: true };
salva(giorno, f, 1);
assert.deepEqual(carica(giorno).partita, f);
const ospite = { ...f, coppia: 'ospite' as const };
assert(salva(giorno, ospite, 1, 1));
assert.deepEqual(carica(giorno).partita, ospite);
assert.equal(salva(giorno, { ...f, bis: false }, 1, 0), false);
assert.deepEqual(carica(giorno).partita, ospite);
assert.deepEqual(riepilogo(), { giorni: 1, bis: 0, libere: 0 });
const doppio = { ...vuota(), vie: [una, due] };
salva(giorno, doppio, 1);
salva(giorno, s, 1);
assert.deepEqual(carica(giorno).partita, doppio);
for (const p of [
  { ...s, indice: 99 },
  { ...f, vie: [una, una] },
  { ...s, mosse: [{ i: 0, j: 0, op: '+' as const }] },
  { ...doppio, bis: true },
]) {
  assert.deepEqual(verifica(g, p), vuota());
}
let t = carica();
for (let i = 1; i <= 200; i++) {
  assert.equal(t.numero, i);
  const soluzioni = [...vie(iniziali(t.g), t.g.meta)].slice(0, 2);
  assert.equal(soluzioni.length, 2);
  const passi = soluzioni.map((ms) => ms.map(({ i, j, op }) => ({ i, j, op })));
  for (const ms of passi) assert.equal(riproduci(t.g, ms).tessere[0]?.n, t.g.meta);
  const v = { ...vuota(), vie: passi, aiuto: i % 5 === 0 };
  salva(undefined, v, i);
  assert.deepEqual(carica().partita, v);
  t = prossima(i);
  assert.deepEqual(prossima(i), t);
}
assert.deepEqual(carica(giorno).partita, doppio);
assert.deepEqual(riepilogo(), { giorni: 1, bis: 1, libere: 200 });
const guasto = { ...vuota(), vie: [una, una] };
archivio.set(
  CHIAVE_DOPPIO,
  JSON.stringify({ giorni: { [giorno]: guasto, ieri: doppio }, libera: guasto, fatti: 0, livello: 0 }),
);
assert.deepEqual(riepilogo(), { giorni: 0, bis: 0, libere: 0 });
for (const rotto of [
  '{',
  'null',
  '{}',
  '{"giorni":{},"fatti":0,"livello":0}',
  '{"giorni":[],"libera":[],"fatti":2,"livello":3}',
]) {
  archivio.set(CHIAVE_DOPPIO, rotto);
  assert.deepEqual(carica().partita, vuota());
  assert.deepEqual(prossima(1).partita, vuota());
}
console.log('Ripresa verificata · 200 partite libere, calendario separato, dati danneggiati, bis e idempotenza.');
