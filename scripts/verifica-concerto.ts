import {flipper,punteggi} from '../src/concerto/flipper.ts';
import assert from 'node:assert/strict';
import {rngConSeme} from '../src/engine/caso.ts';
import {accorda, accordata, allineati, aperta, arpe, cieli, distanza, figure,
  passati, possibile, prossima, prossimoNodo, sequenza, sposta, type Spartito} from '../src/concerto/regole.ts';
import {nuovaArpa, nuovaFigura, nuovoCielo} from '../src/concerto/variazioni.ts';

// Due accordi fisicamente diversi, stesse tre somme e stesso totale.
assert(accordata([4,4,5,3],[5,3,6,2]));
assert.deepEqual(accorda([4,4,5,3],[5,3,6,2]),[]);
assert(!accordata([3,6,2,5],[5,3,6,2]));
const rnd=rngConSeme(1959);
const giri=Number(process.argv[2]??300);
for(let atto=0;atto<3;atto++){
  for(let n=0;n<=giri;n++){
    const t=flipper(atto,n?rnd:undefined);
    assert.ok(t.punti.every((p,i)=>p.x>49&&p.x<291&&p.y>51&&p.y<308&&t.punti.slice(0,i).every(q=>distanza(p,q)>54)));
    const risultati=new Set<number>();
    for(const {angolo,urti} of t.piste){
      assert.equal(urti.length,atto+2);
      assert.equal(new Set(urti.map(u=>u.i)).size,urti.length);
      assert(urti.every((u,i)=>u.t>(urti[i-1]?.t??0)));
      const v=punteggi(t.via,t.segni,urti);
      const finale=v.at(-1)!;
      risultati.add(finale);
      if(angolo===t.centro)assert.equal(finale,t.meta);
      if(angolo===t.iniziale)assert.notEqual(finale,t.meta);
    }
    assert(risultati.size>=2);
    if(!n&&atto===0){
      assert.equal(t.meta,15);
      assert.deepEqual(punteggi(4,t.segni,t.piste[1]!.urti),[4,7,21]);
      assert.deepEqual(punteggi(4,t.segni,t.piste[5]!.urti),[4,12,15]);
    }
    const f=n?nuovaFigura(atto,rnd):figure[atto]!;
    assert(possibile(f,[]));
    const dispari=f.nodi.map((_,k)=>f.lati.filter(l=>l.includes(k)).length%2===1);
    assert.equal(dispari.filter(Boolean).length,2);
    dispari.forEach((puoPartire,k)=>assert.equal(possibile(f,[k]),puoPartire));
    const via:number[]=[];
    for(let i=0;i<=f.lati.length;i++){
      const j=prossimoNodo(f,via);
      assert(j>=0);
      via.push(j);
    }
    assert.equal(passati(f,via).size,f.lati.length);
    assert(!possibile(f,[via[0]!,via[1]!,via[0]!]));

    const {inizio,meta}=n?nuovaArpa(atto,rnd):arpe[atto]!;
    assert(!accordata(inizio,meta));
    let v=inizio;
    for(const {i,d} of accorda(v,meta)){
      const nuova=sposta(v,i,d);
      assert.deepEqual(sposta(nuova,i,-d),v);
      assert(nuova.every(k=>k>=2&&k<=6));
      v=nuova;
    }
    assert(accordata(v,meta));

    const c=n?nuovoCielo(atto,rnd):cieli[atto]!;
    const scelte=sequenza(c,[]);
    assert(scelte && new Set(scelte).size===c.limite);
    assert(allineati(c,scelte));
    assert(!allineati(c,scelte.slice(1)));
    assert.equal(c.salti.length,new Set(c.salti).size);
  }
}
// Tutti i sottoinsiemi di prove, incluse le isole con una voce rimandata.
for(let mask=0;mask<4096;mask++){
  const s:Spartito={};
  for(let i=0;i<12;i++)if(mask&(1<<i))s[i]=[2,3];
  const a=aperta(s),p=prossima(s);
  if(a<3){assert.equal(Math.floor(p/4),a);assert(!s[p])}
  else {assert.equal(p,12);assert(Object.keys(s).length>=9)}
}
console.log('Concerto · 12 scene e '+giri*12+' varianti risolvibili. Verificati 4096 stati della progressione.');
