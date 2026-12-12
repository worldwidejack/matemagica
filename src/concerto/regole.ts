/** Tre isole. In ogni isola bastano tre prove, nell'ordine che si preferisce. */
export const ISOLE = [
  { titolo:'L’approdo delle forme', scena:'approdo', punti:[[23,57],[62,50],[34,30],[76,19]] },
  { titolo:'La lira del vento', scena:'armonia', punti:[[28,68],[70,53],[28,38],[65,22]] },
  { titolo:'La scacchiera rossa', scena:'giochi', punti:[[27,62],[68,51],[30,35],[69,21]] },
] as const;
export const VOCI = ['Cometa', 'Filo', 'Arpa', 'Pianeti'] as const;
export const TITOLI = ['Di sponda', 'Un solo tratto', 'L’arpa del vento', 'L’eclissi',
  'Su e giù', 'A vele spiegate', 'Il duetto', 'Il tempo rubato',
  'Stella cadente', 'Baffi nel cielo', 'Il quintetto', 'In orbita'];
export type Spartito = Record<number, number[]>;
export const isola = (i:number) => Math.floor(i/4);
export const gruppo = (a:number) => Array.from({length:4},(_,j)=>a*4+j);
export function raccolte(s:Spartito,a:number){return gruppo(a).filter(j=>s[j]).length}
export function aperta(s:Spartito) {
  for (let a=0;a<3;a++) if (raccolte(s,a)<3) return a;
  return 3;
}
export function prossima(s:Spartito) {
  const a=aperta(s);
  if(a===3) return 12;
  // Ogni isola propone come prima prova un gesto diverso.
  const ordine=[[0,1,2,3],[2,3,1,0],[3,0,2,1]][a]!;
  return a*4+ordine.find(v=>!s[4*a+v])!;
}
export const CHIAVE='matemagica-concerto-v1';
export function leggi():Spartito {
  const s:Spartito={};
  try {
    const dati=JSON.parse(localStorage.getItem(CHIAVE)??'{}');
    TITOLI.forEach((_,i)=>{
      const v:unknown=dati?.[i];
      if(Array.isArray(v)&&v.length>0&&v.length<=32&&v.every(n=>Number.isInteger(n)&&n>=0&&n<16))s[i]=v;
    });
  } catch { /* Resta giocabile anche senza memoria persistente. */ }
  return s;
}
export type Prova = { atto:number; bis:boolean; vinci:(melodia:number[])=>void; aiuto:boolean; finita:boolean };
export type Punto = {x:number;y:number};
export const distanza = (a:Punto,b:Punto) => Math.hypot(a.x-b.x,a.y-b.y);
export const limita = (n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));

// Di sponda. Angolo rispetto alla verticale, stessa inclinazione dopo l'urto.
export const PARTENZA={x:170,y:354};
export const tiri = [
  {angolo:39, posizioni:[.32,.81], r:25},
  {angolo:-31,posizioni:[.16,.34,.81],r:23},
  {angolo:57,posizioni:[.08,.31,.565,.88],r:21}
];
export type Segmento={da:Punto;a:Punto;inizio:number;fine:number};
export function traccia(angolo:number,atto:number):Segmento[]{
  const ang=angolo*Math.PI/180;
  let dx=Math.sin(ang),dy=-Math.cos(ang),p=PARTENZA,t=0;
  const tratti:Segmento[]=[];
  for(let i=0;i<18;i++){
    const tx=dx===0?Infinity:((dx>0?316:24)-p.x)/dx;
    const ty=((dy>0?354:26)-p.y)/dy;
    const d=Math.min(tx,ty);
    const q={x:p.x+d*dx,y:p.y+d*dy};
    if(d>.00001)tratti.push({da:p,a:q,inizio:t,fine:t+d});
    t+=d;
    if(ty<=tx+.00001){
      if(dy>0||atto===0)break;
      dy=-dy;
    }
    if(tx<=ty+.00001)dx=-dx;
    p=q;
  }
  return tratti;
}
export function lungo(s:Segmento[],t:number){
  const u=s.find(k=>k.fine>=t)??s.at(-1)!;
  const f=limita((t-u.inizio)/(u.fine-u.inizio),0,1);
  return {x:u.da.x+f*(u.a.x-u.da.x),y:u.da.y+f*(u.a.y-u.da.y)};
}
export function bersagli(atto:number,prova=tiri[atto]!){
  const s=traccia(prova.angolo,atto);
  return prova.posizioni.map(n=>lungo(s,s.at(-1)!.fine*n));
}
/** Primo ingresso nel cerchio, indipendente dalla frequenza dei fotogrammi. */
export function colpo(s:Segmento[],p:Punto,r:number){
  for(const u of s){
    const l=u.fine-u.inizio;
    const d=((p.x-u.da.x)*(u.a.x-u.da.x)+(p.y-u.da.y)*(u.a.y-u.da.y))/l;
    const h2=r*r-(distanza(p,u.da)**2-d*d);
    if(h2>=0 && d+Math.sqrt(h2)>=0 && d-Math.sqrt(h2)<=l)
      return u.inizio+Math.max(0,d-Math.sqrt(h2));
  }
  return Infinity;
}

// Un solo tratto. L'ordine della penna diventa una melodia.
export type Figura={nodi:number[][];lati:number[][];nome:string};
export const figure:Figura[]=[
  {nome:'Un pesce!',nodi:[[46,116],[46,268],[127,192],[200,100],[298,192],[200,284]],
    lati:[[0,1],[0,2],[1,2],[2,3],[3,4],[4,5],[5,2],[3,5]]},
  {nome:'Una barca!',nodi:[[37,238],[110,326],[230,326],[303,238],[163,238],[163,54],[54,194],[278,194],[163,194]],
    lati:[[0,1],[1,2],[2,3],[3,4],[4,0],[4,8],[8,5],[5,6],[6,8],[5,7],[7,8]]},
  {nome:'Sono io!',nodi:[[41,72],[120,130],[220,130],[299,72],[292,226],[170,319],[48,226],[170,228],[104,188],[236,188]],
    lati:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[8,1],[8,7],[2,9],[9,7],[7,5],[1,7],[2,7]]},
];
export function lato(f:Figura,a:number,b:number) {
  return f.lati.findIndex(([i,j])=>(i===a&&j===b)||(i===b&&j===a));
}
export function passati(f:Figura,via:number[]){
  return new Set(via.slice(1).map((b,j)=>lato(f,via[j]!,b)));
}
/** Criterio di Eulero sul grafo rimasto, incluse eventuali parti isolate. */
export function possibile(f:Figura,via:number[]){
  const usati=passati(f,via);
  if(usati.has(-1)||usati.size!==Math.max(0,via.length-1))return false;
  const restano=f.lati.filter((_,i)=>!usati.has(i));
  if(!restano.length)return true;
  const grado=f.nodi.map((_,i)=>restano.filter(l=>l.includes(i)).length);
  const dispari=grado.flatMap((n,i)=>n%2?[i]:[]);
  if(dispari.length>2)return false;
  const da=via.at(-1)??dispari[0]??restano[0]![0]!;
  if(dispari.length&&!dispari.includes(da))return false;
  const raggiunti=new Set([da]);
  for(const n of raggiunti)for(const l of restano)if(l.includes(n))l.forEach(x=>raggiunti.add(x));
  return grado.every((g,i)=>!g||raggiunti.has(i));
}
export function prossimoNodo(f:Figura,via:number[]) {
  return f.nodi.findIndex((_,n)=>possibile(f,[...via,n]));
}

// Ogni uccellino occupa un tratto di un unico filo che passa su carrucole.
export const arpe=[
  {inizio:[5,2,5],meta:[3,5,4]},
  {inizio:[3,6,2,5],meta:[5,3,6,2]},
  {inizio:[6,2,3,6,3],meta:[2,5,6,2,5]},
];
export function sposta(v:number[],i:number,passi:number){
  const w=v.slice(), j=(i+1)%v.length;
  const d=limita(passi, Math.max(2-v[i]!,v[j]!-6), Math.min(6-v[i]!,v[j]!-2));
  w[i]=v[i]!+d; w[j]=v[j]!-d;
  return w;
}
export function accordata(v:number[],meta:number[]){return v.every((n,i)=>n===meta[i])}
export type Mossa={i:number;d:number};
/** Ricerca dell'indizio più corto dalla disposizione attuale, anche dopo errori. */
export function accorda(v:number[],meta:number[]):Mossa[]{
  const coda=[{s:v,m:[] as Mossa[]}], visti=new Set([v.join('')]);
  for(const {s,m} of coda){
    if(accordata(s,meta))return m;
    for(let i=0;i<s.length;i++)for(const d of [1,-1,2,-2,3,-3,4,-4]){
      const w=sposta(s,i,d),k=w.join('');
      if(visti.has(k))continue;
      visti.add(k);coda.push({s:w,m:[...m,{i,d:w[i]!-s[i]!}]});
    }
  }
  return [];
}

// L'eclissi. Ogni pianeta avanza di una tacca per battito nel suo anello.
export const cieli=[
  {periodi:[6,4],mancano:[5,3],salti:[2,4,7,9],limite:2},
  {periodi:[8,5],mancano:[3,4],salti:[2,5,7,9,12],limite:3},
  {periodi:[9,7,5],mancano:[6,3,4],salti:[3,5,8,11,13,16],limite:3},
];
export type Cielo=typeof cieli[number];
export const passi=(c:Cielo,scelte:number[])=>scelte.reduce((s,n)=>s+c.salti[n]!,0);
export const resta=(c:Cielo,tot:number)=>c.periodi.map((p,i)=>((c.mancano[i]!-tot)%p+p)%p);
export function allineati(c:Cielo,scelte:number[]){
  return scelte.length===c.limite && resta(c,passi(c,scelte)).every(n=>!n);
}
export function sequenza(c:Cielo,s:number[]):number[]|null {
  if(s.length===c.limite)return allineati(c,s)?s:null;
  for(let i=0;i<c.salti.length;i++){
    if(s.includes(i))continue;
    const ok=sequenza(c,[...s,i]);if(ok)return ok;
  }
  return null;
}
