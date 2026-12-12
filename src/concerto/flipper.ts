import {intero, scegli, type Rng} from '../engine/caso.ts';
import {colpo,traccia,type Punto} from './regole.ts';

// La mira scatta fra traiettorie complete. Sul telefono si sceglie un conto,
// senza dover indovinare una finestra di mezzo grado. Conta l'ordine degli urti.
const tavoli = [
  {via:4, centro:39, gradi:[-52,-39,-12,0,12,39,52], segni:['×3','+3','+3','×3','+5','+2'],
    punti:[[255,249],[247,88],[85,249],[93,88],[170,208],[170,108]]},
  {via:6, centro:-31, gradi:[-65,-59,-31,-10,6,21,32,43,59], segni:['+4','×2','−4','×3','+5','−3','+7'],
    punti:[[107,249],[65,153],[197,229],[247,270],[268,117],[134,88],[203,96]]},
  {via:8, centro:53, gradi:[-62,-46,-36,-12,9,36,43,53], segni:['−3','+6','+4','×2','×3','−5','+8','×2'],
    punti:[[251,302],[149,151],[157,69],[157,275],[78,97],[254,93],[74,221],[243,207]]},
];
export function opera(n:number,segno:string){
  const k=Number(segno.slice(1));
  return segno[0]==='×'?n*k:segno[0]==='+'?n+k:n-k;
}
export function percorso(atto:number,angolo:number,punti:Punto[]){
  const tratti=traccia(angolo,atto);
  const urti=punti.map((p,i)=>({i,t:colpo(tratti,p,37-atto*2)}))
    .filter(u=>Number.isFinite(u.t)).sort((a,b)=>a.t-b.t).slice(0,atto+2);
  return {angolo,tratti,urti};
}
export function punteggi(via:number,segni:string[],urti:{i:number}[]){
  const valori=[via];
  for(const u of urti)valori.push(opera(valori.at(-1)!,segni[u.i]!));
  return valori;
}
export function flipper(atto:number,r?:Rng):{
  via:number;segni:string[];meta:number;piste:ReturnType<typeof percorso>[];
  punti:Punto[];iniziale:number;centro:number;
}{
  const tavolo=tavoli[atto]!;
  const punti=tavolo.punti.map(([x,y])=>({x:x!,y:y!}));
  const piste=tavolo.gradi.map(g=>percorso(atto,g,punti));
  const iniziale=atto===0?-39:atto===1?21:-36;
  const via=r?intero(r,4,9):tavolo.via;
  const segni=r?tavolo.segni.map(s=>s[0]!+String(intero(r,2,s[0]==='×'?3:8))):tavolo.segni;
  const arrivo=(p:typeof piste[number])=>punteggi(via,segni,p.urti).at(-1)!;
  const primo=arrivo(piste.find(p=>p.angolo===iniziale)!);
  const valide=piste.filter(p=>arrivo(p)>via && arrivo(p)<100 && arrivo(p)!==primo
    && punteggi(via,segni,p.urti).every(n=>n>0));
  if(r&&!valide.length)return flipper(atto);
  const scelta=r?scegli(r,valide):piste.find(p=>p.angolo===tavolo.centro)!;
  return {via,segni,meta:arrivo(scelta),piste,punti,iniziale,centro:scelta.angolo};
}
