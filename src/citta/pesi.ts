import { intero, type Rng } from '../engine/caso.ts';

export type Volo = { meta: number; fila: number[]; posti: number };
export const somma = (fila: number[]) => fila.reduce((a,b)=>a+b,0);

export function soluzioni({ fila, meta, posti }: Volo) {
  const scelte: number[][] = [];
  for (let k=1; k < (1<<fila.length); k++) {
    const numeri = fila.filter((_,i)=> k & (1<<i));
    if (numeri.length === posti && somma(numeri) === meta) scelte.push(numeri);
  }
  return scelte;
}

/** Una sola combinazione per il primo giro. Poi introduciamo somme a tre
 * termini e obiettivi con due soluzioni, entrambi premiati allo stesso modo. */
export function partita(rng: Rng, grado: number): Volo[] {
  const prove: Volo[] = [];
  if (!grado) prove.push({ meta: 7, fila:[3,6,4,2], posti:2 });
  const alte = Math.min(20,Math.floor(grado)*2);
  while (prove.length<3) {
    const posti = prove.length === 2 || grado>=4 ? 3 : 2;
    const fila:number[] = [];
    const sacchetto = Array.from({length:10+alte},(_,i)=>i+2+alte);
    for(let i=0;i<5;i++) fila.push(sacchetto.splice(intero(rng,0,sacchetto.length-1),1)[0]!);
    const inizio=intero(rng,0,4);
    const salto=intero(rng,1,4);
    const meta=somma(Array.from({length:posti},(_,i)=>fila[(inizio+salto*i)%5]!));
    if (!prove.some(p=>p.meta===meta)) prove.push({meta,fila,posti});
  }
  return prove;
}
