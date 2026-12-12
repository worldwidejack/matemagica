import assert from 'node:assert/strict';
import {rngConSeme} from '../src/engine/caso.ts';
import {accorda, accordata, allineati, aperta, arpe, bersagli, cieli, colpo, distanza, figure,
  passati, possibile, prossima, prossimoNodo, sequenza, sposta, tiri, traccia, type Spartito} from '../src/concerto/regole.ts';
import {nuovaArpa, nuovaFigura, nuovoCielo, nuovoTiro} from '../src/concerto/variazioni.ts';

const rnd=rngConSeme(1959);
const giri=Number(process.argv[2]??300);
for(let atto=0;atto<3;atto++){
  for(let n=0;n<=giri;n++){
    const t=n?nuovoTiro(atto,rnd):tiri[atto]!;
    const b=bersagli(atto,t);
    assert.ok(Math.abs(t.angolo)<=68);
    assert.ok(b.every((p,i)=>p.x>24&&p.x<316&&p.y>26&&p.y<354&&b.slice(0,i).every(q=>distanza(p,q)>2*t.r)));
    for(const delta of [-.5,0,.5]){
      const linea=traccia(t.angolo+delta,atto);
      assert(linea.length>1);
      assert(b.every(p=>Number.isFinite(colpo(linea,p,t.r+3))));
    }
    const f=n?nuovaFigura(atto,rnd):figure[atto]!;
    assert(possibile(f,[]));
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
    assert.deepEqual(v,meta);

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
