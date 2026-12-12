import { useState } from 'react';
import { suona, vibra } from '@/audio/sfx';
import { Freccia } from '@/citta/Attori';
import { Attore, useReazione } from '@/concerto/Guida';
import { applica, combina, iniziali, SEGNI, soluzioni, type Tessera } from '@/due/strade';
import type { Op } from '@/games/bersaglio/logica';
import type { Giro } from './partita';

type Riga = { tessere:Tessera[]; conto?:string };
export function Tavolo({giro,centro,esclusa,basta}:{
  giro:Giro; centro:(via:Tessera,aiuto:boolean,pulito:boolean)=>void; esclusa?:Tessera; basta:()=>void
}){
  const [storia,scrivi]=useState<Riga[]>(()=>[{tessere:iniziali(giro)}]);
  const {tessere,conto}=storia.at(-1)!;
  const [indice,prendi]=useState<number>();
  const [segno,operazione]=useState<Op>();
  const [avviso,spiega]=useState('');
  const [aiuto,aiutato]=useState(false);
  const [errori,sbaglia]=useState(0);
  const {evento,reagisci}=useReazione();
  const a=indice===undefined?undefined:tessere[indice];

  function pulisci(){
    prendi(undefined); operazione(undefined); spiega('');
  }
  function errore(testo:string){
    reagisci('male'); suona('sbagliato'); vibra(30);
    sbaglia(errori+1); spiega(testo);
  }
  function tocca(j:number) {
    spiega('');
    if(indice===j){pulisci();suona('tap');return}
    if(!a || indice===undefined || !segno) {
      prendi(j);suona('tap');reagisci('pensa');return;
    }
    const b=tessere[j]!;
    const esito=combina(a,segno,b);
    if(!esito) {
      const motivo=segno==='−'?'Il risultato deve essere positivo.':
        b.n===1?'Prova un divisore maggiore di 1.':'Serve una divisione senza resto.';
      errore(motivo); operazione(undefined); return;
    }
    const passo=a.n+' '+segno+' '+b.n+' = '+esito.n;
    if(tessere.length===2){
      if(esito.n!==giro.meta || esito.chiave===esclusa?.chiave){
        pulisci();
        errore(esito.n===giro.meta?'È la stessa strada! Cambia il primo conto.':passo+' · Prova ancora.');
        return;
      }
      centro(esito,aiuto,!aiuto && errori===0);
      return;
    }
    const nuove=applica(tessere,{i:indice,j,op:segno,esito});
    scrivi([...storia,{tessere:nuove,conto:passo}]); pulisci();
    suona('combo',storia.length/3); vibra(12); reagisci('bene');
  }
  function annulla(){
    if(indice===undefined) scrivi(storia.slice(0,-1));
    pulisci();suona('tap');reagisci('pensa');
  }
  function suggerisci(){
    const m=soluzioni(tessere,giro.meta,esclusa?.chiave).next().value?.[0];
    pulisci();aiutato(true);reagisci('aiuto');suona('cip');
    spiega(m ? 'Prova '+tessere[m.i]!.n+' '+m.op+' '+tessere[m.j]!.n+'.'
      :'Da qui non ci arrivi. Annulla l’ultimo conto.');
  }
  const guida=a ? segno?'Scegli il secondo numero.':'Ora tocca un segno.'
    : conto ? 'Usa il risultato per continuare.' : 'Tocca un numero, un segno e un altro numero.';
  return <section className="calcoli">
    <div className="obiettivo">
      <div className="guardiano"><Attore {...evento} sguardo={indice===undefined?1:indice*2/(tessere.length-1)-1}/><Freccia/></div>
      <h1><span>{esclusa?'Di nuovo':'Arriva a'}</span>{giro.meta}</h1>
    </div>
    <div className="banco">
      <div className="formule" aria-live="polite">
        {esclusa && <button className="gia" onClick={basta} aria-label="Torna al risultato">
          <span>{esclusa.testo} = {giro.meta}</span> ×
        </button>}
        <strong>{a ? a.n+' '+(segno ?? '…')+' ?' : conto || (esclusa?'Cambia strada!':'Usa tutti i numeri')}</strong>
        <p key={errori} className={avviso?'avviso':''}>{avviso || guida}</p>
      </div>
      <div className="cifre">
        {tessere.map((t,i)=><button key={t.chiave} onClick={()=>tocca(i)} aria-pressed={i===indice}
          className={(t.segno?'unito':'')+(t.n>=1000?' lungo':'')}>{t.n}</button>)}
      </div>
      <div className="operazioni">
        {SEGNI.map(op=><button key={op} disabled={!a} aria-pressed={segno===op}
          onClick={()=>{operazione(segno===op?undefined:op);spiega('');suona('tap')}}>{op}</button>)}
      </div>
      <footer>
        <button disabled={indice===undefined && !conto} onClick={annulla}>↶ Annulla</button>
        <button onClick={suggerisci}>✦ Indizio</button>
      </footer>
    </div>
  </section>;
}
