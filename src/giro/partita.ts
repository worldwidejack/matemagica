import { intero, rngConSeme, scegli, type Rng } from '../engine/caso.ts';
import { genera, type Espressione, type Lato } from '../games/piu-grande/logica.ts';
import { opera } from '../games/bersaglio/logica.ts';
import { SEGNI, type Enigma } from '../due/strade.ts';

export type Confronto = { a: Espressione; b: Espressione; grande: boolean };
export type Giro = Enigma & { confronti: [Confronto, Confronto] };
export type Progresso = { fatti: number; difficolta: number };
export const PARTENZA: Progresso = { fatti: 0, difficolta: 0 };

export function dopo(g: Progresso, giuste: number, aiuto: boolean): Progresso {
  const passo = giuste === 0 || aiuto ? -1 : giuste === 2 ? 1 : 0;
  return { fatti: g.fatti + 1, difficolta: Math.min(5, Math.max(0, g.difficolta + passo)) };
}

export function daPrendere(c: Confronto): Lato {
  return (c.a.valore > c.b.valore) === c.grande ? 'a' : 'b';
}

function confronto(rng: Rng, grande: boolean, d: number, escluso?: number): Confronto {
  for (let k = 0; k < 60; k++) {
    const { a, b } = genera(d, rng);
    const c = { a, b, grande };
    const n = c[daPrendere(c)].valore;
    if (n === escluso || n < 3 || n > 65 || !Number.isInteger(a.valore) || !Number.isInteger(b.valore)) continue;
    if (Math.max(a.testo.length,b.testo.length) > 9 || Math.abs(a.valore-b.valore) > Math.max(2,n/8)) continue;
    return c;
  }
  const n = escluso === 24 || escluso === 25 ? 7 : 6;
  return { grande, a: { testo: n+' × 4', valore: n*4, numeri: [n,4] },
    b: { testo: (n*4+8)+' − 7', valore: n*4+1, numeri: [n*4+8,7] } };
}

// Visita anche i sottoinsiemi. Un risultato raggiungibile lasciando da parte
// anche una sola tessera è escluso, qualunque sia la strada che lo produce.
function bersagli(numeri: number[], max: number) {
  const corti = new Set(numeri);
  const mete = new Set<number>();
  const somma = numeri.reduce((a,b)=>a+b,0);
  function visita(pool: number[], prodotto: boolean, sommaODifferenza: boolean) {
    for (const [i,a] of pool.entries()) for (const [j,b] of pool.entries()) {
      if (i===j) continue;
      for (const op of SEGNI) {
        const forte = op==='×' || op==='÷';
        if (j<i && (op==='+' || op==='×')) continue;
        const r = opera(a,op,b);
        if (r===null) continue;
        if (pool.length===2) {
          if (r>=12 && r<=max && r!==somma && (forte || prodotto) && (!forte || sommaODifferenza)) mete.add(r);
        } else {
          corti.add(r);
          visita([...pool.filter((_,k)=>k!==i && k!==j),r], prodotto || forte, sommaODifferenza || !forte);
        }
      }
    }
  }
  visita(numeri,false,false);
  return [...mete].filter(n=>!corti.has(n));
}

const PRIMO: Giro = {
  confronti: [
    { grande:true, a:{testo:'4 × 4',valore:16,numeri:[4,4]}, b:{testo:'9 + 6',valore:15,numeri:[9,6]} },
    { grande:false, a:{testo:'10 − 3',valore:7,numeri:[10,3]}, b:{testo:'12 ÷ 2',valore:6,numeri:[12,2]} },
  ],
  numeri:[16,6,4], meta:40,
};

// Il seme dipende dal giro. Uscendo e rientrando si ritrova lo stesso problema.
export function prepara({ fatti, difficolta: d }: Progresso): Giro {
  if (!fatti) return PRIMO;
  const rng = rngConSeme(0x541e23 + 7919 * fatti + d);
  const grande = rng()<.5;
  for (let k=0;k<12;k++) {
    const primo = confronto(rng,grande,Math.min(7,3+d));
    const a = primo[daPrendere(primo)].valore;
    const secondo = confronto(rng,!grande,Math.min(6,1+d),a);
    const b = secondo[daPrendere(secondo)].valore;
    if (a===b) continue;
    const piccoli = [2,3,4,5,6,7,8,9].filter(n=>n!==a && n!==b);
    const numeri = [a,b,...piccoli.splice(intero(rng,0,piccoli.length-1),1)];
    if (d>=3 && fatti%3!==0) numeri.push(scegli(rng,piccoli));
    const mete = bersagli(numeri,60+d*20);
    if (mete.length) return {confronti:[primo,secondo], numeri, meta:scegli(rng,mete)};
  }
  return PRIMO;
}
