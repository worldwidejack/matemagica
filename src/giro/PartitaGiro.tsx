import { useEffect, useRef, useState } from 'react';
import { menoMovimento } from '@/anim/orologio';
import { suona, vibra } from '@/audio/sfx';
import { Freccia } from '@/citta/Attori';
import { Scena } from '@/citta/Casa';
import { Attore, useReazione } from '@/concerto/Guida';
import { type Tessera, iniziali, soluzioni } from '@/due/strade';
import type { Stelle } from '@/engine/regole';
import { risultato, type Lato } from '@/games/piu-grande/logica';
import { useProfilo } from '@/profilo/store';
import { Icona } from '@/ui/kit';
import { Suoni } from '@/ui/Suoni';
import { daPrendere, dopo, prepara, type Giro } from './partita';
import { Tavolo } from './Tavolo';
import './giro.css';

function Pesi({ giro, indice, preso, avanti }: {
  giro:Giro; indice:number; preso:(giusto:boolean)=>void; avanti:()=>void;
}) {
  const c=giro.confronti[indice]!;
  const corretto=daPrendere(c);
  const [scelta,scegli]=useState<Lato>();
  const ok=scelta===corretto;
  const origine=useRef<HTMLSpanElement>(null);
  const arrivo=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    if(!scelta || menoMovimento() || !origine.current || !arrivo.current) return;
    const da=origine.current.getBoundingClientRect();
    const a=arrivo.current.getBoundingClientRect();
    const x=da.left + da.width/2 - a.left - a.width/2;
    const y=da.bottom - a.top;
    arrivo.current.animate([
      {transform:'translate('+x+'px,'+y+'px) scale(.15)',opacity:0},
      {transform:'translate('+x*.64+'px,'+y*.9+'px) scale(1.13) rotate(-16deg)',opacity:1,offset:.34},
      {transform:'translateY(4px) scale(1.12,.91)',offset:.81},
      {transform:'none'},
    ],{duration:480,delay:260,fill:'backwards',easing:'ease-in-out'});
  },[scelta]);
  const [occhi,guarda]=useState(0);
  // Solo le risposte esatte passano da sé. L'errore resta leggibile fino al tocco.
  useEffect(()=>{
    if(!ok) return;
    const id=window.setTimeout(avanti,1300);
    return ()=>window.clearTimeout(id);
  },[ok,avanti]);
  function scegliPeso(lato:Lato){
    if(scelta) return;
    scegli(lato);
    preso(lato===corretto);
    suona(lato===corretto?'giusto':'sbagliato',indice*.5);
    vibra(lato===corretto?15:35);
  }
  const alto = c.a.valore<c.b.valore;
  const vinto = c[corretto].valore;
  const istruzione=c.grande?'più grande':'più piccolo';
  return <section className="pesi">
    <h1>Tocca il <em>{istruzione}</em></h1>
    <div className={'bilico'+(scelta ? (alto?' pende-dx':' pende-sx'):'')}>
      <div className="asta">
        <div className="equilibrista">
          <Attore tipo={scelta ? ok?'bene':'male':indice?'pensa':'ciao'} sguardo={scelta ? (corretto==='a'?-1:1) : occhi}/>
        </div>
        <Freccia/>
        {(['a','b'] as const).map((lato,i)=>{
          const e=c[lato];
          const stato=scelta ? lato===corretto?' preso':lato===scelta?' sbagliato':' scartato':'';
          return <button key={lato} className={'peso peso-'+lato+stato}
            disabled={!!scelta} aria-label={e.testo} onClick={()=>scegliPeso(lato)}
            onPointerEnter={()=>guarda(i?1:-1)} onPointerLeave={()=>guarda(0)}
            onFocus={()=>guarda(i?1:-1)} onBlur={()=>guarda(0)}>
            <svg viewBox="0 0 160 60" aria-hidden preserveAspectRatio="none">
              <path d="M22 60L80 1L138 60" stroke="#101332" strokeWidth="5" fill="none"/>
              <path d="M24 60L80 3L136 60" stroke="#ffba40" strokeWidth="2" fill="none"/>
              <circle cx="80" cy="5" r="7" stroke="#141035" strokeWidth="4" fill="#ffbf35"/>
            </svg>
            <span ref={lato===corretto?origine:undefined} className={'cartello'+(e.testo.length>=8?' fit':'')}>
              {e.testo}
              {scelta && <strong>{risultato(e.valore)}</strong>}
            </span>
          </button>;
        })}
      </div>
    </div>
    <div className="raccolta" aria-live="polite">
      <div className="gettoni">{giro.numeri.map((n,i)=>{
        const trovato=i<indice || (i===indice && scelta);
        return <span key={i} ref={i===indice?arrivo:undefined} className={trovato?'in-tasca':i>1?'regalo':''}>
          {trovato || i>1?n:'?'}
        </span>;
      })}</div>
      {scelta && !ok
        ? <button className="correzione" onClick={avanti}>Il {istruzione} è {vinto} <Icona nome="freccia"/></button>
        : <p>{ok?'Preso il '+vinto+'!':indice?'Ancora un numero e si va al bersaglio.':'Raccogli due numeri per il bersaglio.'}</p>}
    </div>
  </section>;
}

type Vittoria = { prima:Tessera; xp:number; altra:boolean; seconda?:Tessera };

export function PartitaGiro({esci}:{esci:()=>void}){
  const [progresso,riparti]=useState(()=>useProfilo.getState().giro);
  const [giro,setGiro]=useState(()=>prepara(progresso));
  const [indice,vai]=useState(0);
  const [esiti,segna]=useState<boolean[]>([]);
  const [fine,salva]=useState<Vittoria>();
  const [bonus,raddoppia]=useState(false);
  const {evento,reagisci}=useReazione();
  const numero=progresso.fatti+1;
  const avanti=()=>vai(indice+1);
  function centro(via:Tessera,aiuto:boolean,pulito:boolean){
    if(fine){
      if(!bonus) return;
      salva({...fine,seconda:via});
      raddoppia(false);
    } else {
      const giuste=esiti.filter(Boolean).length;
      const stelle=(giuste+1) as Stelle;
      const {xpGuadagnati}=useProfilo.getState().registraPartita({
        gioco:'bersaglio', punteggio:100*stelle, stelle, giuste:giuste+1,
        risolti:1, puliti:pulito?1:0, bravuraDopo:0, giro:dopo(progresso,giuste,aiuto),
      });
      const altra=!soluzioni(iniziali(giro),giro.meta,via.chiave).next().done;
      salva({prima:via,xp:xpGuadagnati,altra});
      segna([...esiti,true]);
    }
    vibra(22);
    suona('festa');
    reagisci('festa');
  }
  function successivo(){
    const prossimo=useProfilo.getState().giro;
    riparti(prossimo);
    setGiro(prepara(prossimo));
    vai(0); segna([]); salva(undefined); raddoppia(false);
    suona('livello');
  }
  return <main className={'citta giro'+(indice===2?' al-bersaglio':'')}>
    <Scena notte={indice===2}/>
    <header className="testata">
      <button onClick={esci} aria-label="Torna al titolo"><Icona nome="chiudi"/></button>
      <strong>Giro {numero}
        <span className="punte" aria-label={esiti.filter(Boolean).length+' stelle su 3'}>
          {[0,1,2].map(i=><i key={i} className={esiti[i]?'oro':esiti[i]===false?'persa':''}><Icona nome="stella"/></i>)}
        </span>
      </strong>
      <Suoni/>
    </header>
    {indice<2 ? <Pesi giro={giro} key={indice} indice={indice} preso={ok=>segna([...esiti,ok])} avanti={avanti}/>
      : fine && !bonus ? <section className="arrivo">
        <div className="trionfo"><Attore {...evento} numeri premio={fine.seconda?2:1}/><Freccia/></div>
        <h1>{fine.seconda?'Doppio centro!':'Centro!'}</h1>
        <div className="vie">
          {[fine.prima,fine.seconda].map((via,i)=>via && <p key={i}>{via.testo} = <em>{giro.meta}</em></p>)}
          <small>Giro {numero} completato · +{fine.xp} XP</small>
        </div>
        <button className="sipario" onClick={successivo}>Giro {numero+1} <Icona nome="freccia"/></button>
        {fine.altra && !fine.seconda
          ? <button className="ancora" onClick={()=>{suona('cip');raddoppia(true)}}>Trova un’altra strada</button>
          : <button className="ancora" onClick={esci}>Torna a casa</button>}
      </section>
      : <Tavolo giro={giro} centro={centro} esclusa={fine?.prima} basta={()=>raddoppia(false)}/>}
  </main>;
}
