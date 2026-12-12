import './recita.css';
import {useEffect,useRef,useState,useSyncExternalStore,type ReactNode} from 'react';
import {Micio,type Posa} from '@/citta/Attori';
import {menoMovimento} from '@/anim/orologio';
import {suona} from '@/audio/sfx';
import {Esempio} from './Esempio';

type Evento = 'ciao'|'pensa'|'bene'|'male'|'festa'|'aiuto'|'tiro'|'attesa'|'preso'|'dubbio';
type Battuta = {tipo:Evento; numero:number};
export function useReazione(inizio:Evento='ciao'){
  const [evento,registra]=useState<Battuta>({tipo:inizio,numero:0});
  function reagisci(tipo:Evento){registra(v=>({tipo,numero:v.numero+1}))}
  return {evento,reagisci};
}

// Unità di due fotogrammi a 24 fps. Le pose tornano al riposo anche
// se il testo del suggerimento rimane visibile.
const sequenze:Record<Evento,[Posa,number][]>={
  attesa:[['riposo',10],['conta',8],['chiude',1]],
  preso:[['riposo',2],['chiude',1],['complice',5]],
  dubbio:[['conta',4],['chiude',1],['oops',9]],
  ciao:[['chiude',1],['saluto',12],['complice',4],['chiude',1]],
  pensa:[['conta',10],['chiude',1]],
  bene:[['chiude',1],['complice',7],['saluto',2]],
  male:[['chiude',2],['occhi',7],['chiude',1],['oops',12],['chiude',1]],
  tiro:[['chiude',1],['conta',21]],
  aiuto:[['chiude',1],['indica',17],['complice',4]],
  festa:[['chiude',2],['evviva',10],['complice',6],['chiude',1],['dirige',24]],
};
const bis:[Posa,number][][]=[
  [['dirige',29]],
  [['conta',7],['complice',16]],
  [['occhi',6],['chiude',1],['complice',14]],
  [['conta',7],['occhi',8],['complice',10]],
];
function Sorpresa({gioco}:{gioco:number}){
  if(gioco===3)return <div aria-hidden className="pianeta-in-festa"><i/></div>;
  if(gioco===1)return <svg viewBox="0 0 240 72" className="piccolo-cielo" aria-hidden>
    <path d="M22 56L79 20L133 51L219 13" fill="none" stroke="#ffe8b3" strokeWidth="3" strokeLinecap="round" pathLength="1"/>
    {[[22,56],[79,20],[133,51],[219,13]].map(([x,y])=><path key={x} transform={'translate('+x+' '+y+')'}
      fill="#ffcf43" d="M-14 0L-4 -4L0 -16L4 -4L14 0L4 4L0 16L-4 4Z"/>)}
  </svg>;
  return null;
}
// La posa ferma comunica l'intenzione, evitando i passaggi di mezzo
// come il sobbalzo prima di ricontrollare un errore.
const ferme:Record<Evento,Posa>={
  attesa:'riposo',preso:'complice',dubbio:'conta',ciao:'riposo',pensa:'conta',
  bene:'complice',male:'oops',festa:'evviva',aiuto:'indica',tiro:'conta',
};
function ascoltaMovimento(cambia:()=>void){
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change',cambia);
  return ()=>media.removeEventListener('change',cambia);
}
export function Attore({tipo,numero=0,sguardo=0,busto=false,premio,numeri=false,inGiro=false}:{
  tipo:Evento;numero?:number;sguardo?:number;busto?:boolean;premio?:number;numeri?:boolean;inGiro?:boolean
}){
  const [disegno,cambia]=useState<Posa>('riposo');
  const ridotto=useSyncExternalStore(ascoltaMovimento,menoMovimento,menoMovimento);
  const posa=ridotto?ferme[tipo]:disegno;
  useEffect(()=>{
    if(ridotto)return;
    const timer:number[]=[];
    let t=0;
    const copione=premio===undefined?sequenze[tipo]:[...sequenze.festa.slice(0,4),...bis[premio]!];
    for(const [p,d] of copione){
      timer.push(window.setTimeout(()=>cambia(p),t));
      t+=d*1000/12;
    }
    timer.push(window.setTimeout(()=>cambia('riposo'),t));
    return ()=>timer.forEach(id=>clearTimeout(id));
  },[numero,tipo,premio,ridotto]);
  return <div className={'interprete '+(busto?'primo-piano':'tutto-intero')}>
    <Micio posa={posa} sguardo={sguardo} busto={busto} ospite={premio===2} inGiro={inGiro}/>
    {!inGiro&&premio!==undefined&&<Sorpresa gioco={premio}/>}
    {posa==='occhi'&&<i aria-hidden className="sobbalzo">!</i>}
    {posa==='indica'&&<i aria-hidden className="idea">✦</i>}
    {!ridotto&&posa==='evviva'&&<div aria-hidden className="note-in-aria"><i>{numeri?'÷':'♪'}</i><i>{numeri?'×':'♫'}</i><i>{numeri?'+':'♪'}</i></div>}
  </div>;
}

export function Guida({gioco,evento,sguardo=0,finita,aiuto,titolo,children}:{
  gioco:number;evento:Battuta;sguardo?:number;finita:boolean;aiuto:boolean;
  titolo:ReactNode;children:ReactNode;
}){
  const [aperto,apri]=useState(false);
  const finestra=useRef<HTMLDialogElement>(null);
  const tipo=finita?'festa':aiuto?'aiuto':evento.tipo;
  useEffect(()=>{
    if(aperto)finestra.current?.showModal();
    if(finita)finestra.current?.close();
  },[aperto,finita]);
  return <>
    <div className={'battuta scena-'+tipo}>
      <button className="suggeritore" aria-label="Come si gioca" disabled={finita}
        onClick={()=>{suona('cip');apri(true)}}>
        <Attore tipo={tipo} numero={evento.numero} sguardo={sguardo} busto/>
        <span aria-hidden>?</span>
      </button>
      <div className="nuvola" aria-live="polite"><strong>{titolo}</strong><p>{children}</p></div>
    </div>
    {aperto&&<dialog ref={finestra} className="libretto" aria-label="Come si gioca" onClose={()=>apri(false)}>
      <Esempio gioco={gioco}/>
      <button className="bottone-nota" onClick={()=>{suona('tap');finestra.current?.close()}}>Ho capito</button>
    </dialog>}
  </>;
}
