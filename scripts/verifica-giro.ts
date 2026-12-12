import assert from 'node:assert/strict';
import { daPrendere, dopo, PARTENZA, prepara } from '../src/giro/partita.ts';
import { applica, iniziali, soluzioni } from '../src/due/strade.ts';
import { passiMinimi } from '../src/games/bersaglio/logica.ts';
import { risultato } from '../src/games/piu-grande/logica.ts';

let quattro = 0;
const bersagli = new Set<number>();
const primo = prepara(PARTENZA);
const prima = iniziali(primo);
const vie = [...soluzioni(prima,primo.meta)];
assert.equal(vie.length,2);
for (const via of vie) {
  const chiave = via.reduce(applica,prima)[0]!.chiave;
  const altre = [...soluzioni(prima,primo.meta,chiave)];
  assert.equal(altre.length,1);
  assert.notEqual(altre[0]!.reduce(applica,prima)[0]!.chiave,chiave);
}
assert.equal(dopo(PARTENZA,2,false).difficolta,1);
assert.equal(dopo(PARTENZA,1,false).difficolta,0);
assert.equal(dopo({fatti:10,difficolta:4},2,true).difficolta,3);
for (let fatti = 0; fatti < 400; fatti++) {
  for (let difficolta = 0; difficolta <= 5; difficolta++) {
    const giro = prepara({fatti,difficolta});
    const { numeri, meta, confronti } = giro;
    if (fatti>0) assert.notEqual(giro,primo);
    assert.deepEqual(giro,prepara({fatti,difficolta}));
    assert.notEqual(confronti[0].grande,confronti[1].grande);
    for (const [i,c] of confronti.entries()) {
      assert.notEqual(risultato(c.a.valore),risultato(c.b.valore));
      assert.equal(c[daPrendere(c)].valore,numeri[i]);
      assert.equal((c.grande ? Math.max : Math.min)(c.a.valore,c.b.valore),numeri[i]);
    }
    assert(numeri.every(n=>n>1 && Number.isInteger(n)));
    assert.equal(numeri.length,new Set(numeri).size);
    assert.notEqual(numeri.reduce((a,b)=>a+b),meta);
    assert.equal(passiMinimi(numeri,meta),numeri.length-1);
    const t = iniziali(giro);
    const via = soluzioni(t,meta).next().value;
    assert(via);
    assert.equal(via.reduce(applica,t)[0]!.n,meta);
    if(numeri.length===4) quattro++;
    bersagli.add(meta);
  }
}
console.log('Giri · 2400 verifiche,',quattro,'con quattro numeri,',bersagli.size,'bersagli distinti. Primo giro con due strade.');
