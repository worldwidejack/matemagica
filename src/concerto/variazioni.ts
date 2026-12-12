import {intero, scegli, type Rng} from '../engine/caso.ts';
import {arpe,bersagli,cieli,distanza,sposta,tiri,type Figura} from './regole.ts';

/** Prima una scena disegnata a mano. Quando torni, il bis varia e ha sempre una soluzione. */
export function nuovoTiro(a:number,r:Rng){
  const base=tiri[a]!;
  for(let giro=0;giro<50;giro++){
    const angolo=intero(r,a?25:32,61)*(r()<.5?1:-1);
    const t={...base,angolo,posizioni:base.posizioni.map(p=>p+(r()-.5)*.09)};
    const obiettivi=bersagli(a,t);
    if(obiettivi.every((p,i)=>p.x>50 && p.x<290 && p.y>50 && p.y<307 &&
      obiettivi.slice(0,i).every(q=>distanza(p,q)>2*base.r+12)))return t;
  }
  return {...base,angolo:-base.angolo};
}
export function nuovaFigura(a:number,r:Rng):Figura{
  const n=6+a+intero(r,0,1);
  const angolo=r()*Math.PI;
  const nodi=Array.from({length:n},(_,i)=>{
    const t=angolo+Math.PI*2*i/n,rad=intero(r,111,135);
    return [170+rad*Math.sin(t),184+rad*Math.cos(t)];
  });
  const lati=nodi.map((_,i)=>[i,(i+1)%n]);
  // Un anello più un cammino aperto di diagonali ha esattamente due estremi dispari.
  const usati=[intero(r,0,n-1)];
  for(let i=0;i<2+a;i++){
    const da=usati.at(-1)!;
    const scelte=nodi.map((_,k)=>k).filter(k=>!usati.includes(k)&&Math.abs(da-k)!==1&&Math.abs(da-k)!==n-1);
    if(!scelte.length)break;
    const a=scegli(r,scelte);lati.push([da,a]);usati.push(a);
  }
  return {nome:'Un gioiello!',nodi,lati};
}
export function nuovaArpa(a:number,r:Rng){
  // Partendo da una soluzione e facendo solo mosse reversibili, il ritorno è possibile.
  const n=3+a;
  for(let giro=0;giro<28;giro++){
    const meta=Array.from({length:n},()=>intero(r,2,6));
    let inizio=meta;
    for(let i=0;i<16;i++)inizio=sposta(inizio,intero(r,0,n-1),intero(r,-4,4));
    if(inizio.every((v,k)=>v!==meta[k]))return {inizio,meta};
  }
  const base=arpe[a]!;
  return {inizio:base.meta,meta:base.inizio};
}
export function nuovoCielo(a:number,r:Rng){
  const base=cieli[a]!;
  for(let giro=0;giro<40;giro++){
    const numeri=Array.from({length:10+3*a},(_,j)=>j+1);
    const salti=base.salti.map(()=>numeri.splice(intero(r,0,numeri.length-1),1)[0]!);
    const t=salti.slice(0,base.limite).reduce((s,n)=>s+n,0);
    const mancano=base.periodi.map(p=>t%p);
    if(mancano.every(n=>n>0)&&new Set(mancano).size>1&&t>base.periodi[0]!)
      return {...base,mancano,salti:salti.sort((x,y)=>x-y)};
  }
  return {...base,salti:base.salti.slice().reverse()};
}
