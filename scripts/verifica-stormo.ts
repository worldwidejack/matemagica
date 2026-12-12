import assert from 'node:assert/strict';
import { rngConSeme } from '../src/engine/caso.ts';
import { partita, soluzioni, somma } from '../src/citta/pesi.ts';

let tot=0;
for(let seme=0;seme<10000;seme++){
  const prove = partita(rngConSeme(seme), (seme%21)/2);
  assert.equal(prove.length,3);
  assert.equal(new Set(prove.map(q=>q.meta)).size,3);
  for(const prova of prove){
    const sol = soluzioni(prova);
    assert.ok(sol.length);
    assert.equal(new Set(prova.fila).size,prova.fila.length);
    for(const c of sol){
      assert.equal(c.length,prova.posti);
      assert.equal(somma(c),prova.meta);
    }
    for (let k=0;k<1<<prova.fila.length;k++) {
      const gruppo=prova.fila.filter((_,i)=> k & (1<<i));
      if(gruppo.length>prova.posti)continue;
      const strada=sol.find(v=>gruppo.every(n=>v.includes(n)));
      if(!strada)assert.ok(gruppo.find(n=>!sol[0]!.includes(n)));
      else if(gruppo.length<prova.posti)assert.ok(strada.find(n=>!gruppo.includes(n)));
      else assert.equal(somma(gruppo),prova.meta);
    }
    tot++;
  }
}
console.log('Sul filo ·',tot,'equilibri con almeno una soluzione. Verificati gli indizi per ogni selezione.');
