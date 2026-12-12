import { useState, useEffect, useRef } from 'react';
import { Icona } from '@/ui/kit';
import { Suoni } from '@/ui/Suoni';
import { suona, vibra } from '@/audio/sfx';
import { Scena } from './Casa';
import { Freccia, Micio, Passero } from './Attori';
import { partita, somma, soluzioni } from './pesi';
import { FineLuogo } from '@/ui/FineLuogo';
import type { FinePartita, PlayProps } from '@/engine/partita';
import type { RiepilogoPartita } from '@/profilo/store';
import './volo.css';

type Esito = { fine: FinePartita; riepilogo: RiepilogoPartita };

export function Stormo({ luogo, onFine, onEsci, bravura, inPalestra }: PlayProps) {
  const [giro, cambia] = useState(0);
  const [prove, prepara] = useState(()=>partita(Math.random,luogo===0?0:Math.max(1,bravura)));
  const [posati, scegli] = useState<number[]>([]);
  const [aiuto, aiuta] = useState(false);
  const [assistito, ricorda] = useState(false);
  const [fine, termina] = useState<Esito>();
  const [brezza, soffia] = useState(0);
  const [assistenze, segna] = useState(0);
  const chiuso = useRef(false);
  const prova = prove[giro]!;
  const { fila, meta, posti } = prova;
  const totale = somma(posati);
  const pieno = posati.length === posti;
  const pari = pieno && totale===meta;
  const errori = pieno && !pari;
  const differenza = totale-meta;
  const angolo = pari ? 0 : (differenza<0?-1:1)*Math.min(14,3+Math.abs(differenza)/meta*13);
  const delta = Math.sin(angolo*Math.PI/180)*27;
  const soluzioniValide = soluzioni(prova);
  const soluzione = soluzioniValide.find(s=>posati.every(n=>s.includes(n)));
  const suggerito = soluzione?.find(n=>!posati.includes(n));
  const aiutoTesto = suggerito ? 'Prova con il '+ suggerito +'.' : 'Fai tornare sul filo il '+posati.find(n=>!soluzioniValide[0]?.includes(n))+'.';

  useEffect(()=>{
    if (!pari) return;
    const t = setTimeout(()=>{
      if (giro<2) {
        scegli([]); cambia(giro+1); aiuta(false); ricorda(false);
      } else if (!chiuso.current) {
        chiuso.current=true;
        const stelle = assistenze===0?3:assistenze===1?2:1;
        const f: FinePartita = {
          stelle, punteggio: 300-30*assistenze, bravuraDopo: Math.min(10,bravura+(stelle===3?1:.25)),
          puliti:3-assistenze, risolti:3, dati:[{etichetta:'Equilibri', valore:'3 su 3'}]
        };
        termina({fine:f,riepilogo:onFine(f)});
      }
    }, 1210);
    return ()=>clearTimeout(t);
  },[pari,giro,onFine,assistenze,bravura]);

  if (fine) return <FineLuogo {...fine} vittorie={3} luogo={luogo??0} allenamento={inPalestra}
    onAncora={()=>{chiuso.current=false;prepara(partita(Math.random,Math.max(1,bravura)));cambia(0);aiuta(false);segna(0);ricorda(false);scegli([]);termina(undefined)}}
    onEsci={()=>onEsci(true)} onCasa={()=>onEsci(false)}/>;

  function tocca(n:number) {
    if (pari) return;
    const rientra = posati.includes(n);
    const gruppo = rientra ? posati.filter(x=>x!==n) : [...(pieno?posati.slice(1):posati),n];
    scegli(gruppo);
    soffia(n);
    aiuta(false);
    const completo = gruppo.length === posti;
    if (completo && somma(gruppo)===meta) {
      suona('combo',giro/3); vibra(22);
    } else {
      suona(rientra?'tick':completo?'sbagliato':'cip',fila.indexOf(n)/8); vibra(9);
    }
  }
  const istruzione='Tocca '+(posti===2?'due':'tre')+' uccellini per fare '+meta+'.';
  return <section className={'citta sul-filo' + (pari ? ' in-pari':'')}>
    <Scena notte={giro===2}/>
    <header className="testata">
      <button onClick={()=>onEsci(false)} aria-label="Esci"><Icona nome="chiudi"/></button>
      <div className="stelline" aria-label={'Equilibrio '+(giro+1)+' di 3'}>
        {[0,1,2].map(i=><span key={i} className={i<giro||(pari&&i===giro)?'presa':i===giro?'ora':''}>★</span>)}
      </div>
      <Suoni/>
    </header>
    <div className="consegna">
      <h1>{pari?'In equilibrio!':'Sul filo'}</h1>
      <p>{pari?posati.join(' + ')+' = '+meta:istruzione}</p>
    </div>
    <div className="meccanismo">
      <div className="pennone"/>
      <div className="asse" style={{rotate:angolo+'deg'}}><Freccia/>
        <div className="equilibrista"><Micio inclinazione={angolo} sguardo={pari?0:posati.length?1:-1}
          umore={pari?'felice':errori?'sorpreso':'attento'} salta={pari}/></div>
      </div>
      {[-1,1].map(s => <div key={s} className={'piatto '+(s===1?'destro':'sinistro')} style={{marginTop:(delta*s)+'%'}}>
        <div className="fune"/><div className="ottone">{s===-1?meta:totale}</div>
      </div>)}
      <div className="filo"/>
      {pari && <div aria-hidden className="scintille">
        {[0,1,2,3,4,5,6,7,8,9].map(n=><i style={{rotate:n*36+'deg'}} key={n}/>)}
      </div>}
      {fila.map((n,i)=>{
        const posto = posati.indexOf(n);
        const su = posto!==-1;
        const x = su ? 77+(posto-(posati.length-1)*.5)*(posti===2?14:11) : 50+(i-(fila.length-1)*.5)*(fila.length===5?19:23);
        return <button key={giro+'-'+n} className={'volatile'+(su?' posato':'')+(aiuto && suggerito===n?' suggerito':'')+(brezza===n?' vola':'')}
          style={{left:x+'%', bottom:su?'calc('+(-delta)+'cqw - 1cqw)':'-26cqh',width:su?(posti===3?'13%':'16%'):(fila.length===5?'19.4%':'22%')}}
          aria-label={'Uccellino '+n} aria-pressed={su} onClick={()=>tocca(n)} onAnimationEnd={e=>{if(e.animationName==='atterra' && brezza===n)soffia(0)}}>
          <Passero tono={i} verso={x>50?-1:1} n={n}/>
        </button>
      })}
    </div>
    <footer>
      <p aria-live="polite">{pari ? 'Perfetto!' : aiuto ? aiutoTesto : errori ?
        (totale>meta ? 'Troppo peso!' : 'Troppo leggeri!')+' Tocca un uccellino per cambiarlo.' :
        posati.length ? posati.join(' + ')+' + ? = '+meta : 'Il numero sul petto è il peso.'}</p>
      <button disabled={pari} onClick={()=>{suona('tap');if(!assistito){segna(assistenze+1);ricorda(true)}aiuta(!aiuto)}}>{aiuto?'Nascondi aiuto':'✦  Un indizio'}</button>
    </footer>
  </section>;
}
