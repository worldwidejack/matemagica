import { useEffect, useState } from 'react';
import { suona } from '@/audio/sfx';
import { SENTIERO_BASE } from '@/content/sentiero';
import { GIOCHI } from '@/games/registro';
import { StoriaSchermo } from './Schede';
import { Coriandoli } from './Coriandoli';
import type { FinePartita } from '@/engine/partita';
import type { RiepilogoPartita } from '@/profilo/store';
import { Icona } from './kit';
import { Palco, Scena } from '@/citta/Casa';

export function FineLuogo({ luogo, fine, riepilogo, onAncora, onEsci, onCasa, allenamento }: {
  luogo: number; vittorie: number; fine: FinePartita; riepilogo: RiepilogoPartita;
  onAncora: () => void; onEsci: () => void; onCasa?: () => void; allenamento?: boolean
}) {
  const { stelle } = fine;
  const [carta, apri] = useState(false);
  const [accese, accendi] = useState(0);
  const finale = !allenamento && luogo === SENTIERO_BASE.length - 1 && stelle > 0;
  const dopo = SENTIERO_BASE[luogo+1];
  useEffect(()=>{
    const ids = Array.from({length:stelle},(_,i)=>setTimeout(()=>{
      accendi(i+1); suona('stella', (i+1)/3);
    },200+i*265));
    return ()=>ids.forEach(clearTimeout);
  },[stelle]);
  if (carta && riepilogo.cartaNuova) {
    return <StoriaSchermo id={riepilogo.cartaNuova} nuova onAvanti={()=>{window.scrollTo(0,0);onEsci()}}/>;
  }
  return <section className="citta finale">
    <Scena notte/>
    <header className="testata">
      <button onClick={onCasa??onEsci} aria-label="Esci"><Icona nome="chiudi"/></button>
      <strong>{allenamento?'Sala giochi':'Livello '+(luogo+1)}</strong><strong>{fine.punteggio}</strong>
    </header>
    {(finale||stelle===3)&&<Coriandoli/>}
    <div className="finalissimo">
      <h1>{!stelle?'Ci riproviamo?':finale?'La città è tua!':riepilogo.tappaCompletata?'Tappa completata!':luogo===0?'Che equilibrio!':stelle===3?'Che spettacolo!':'Ce l’hai fatta!'}</h1>
      <div className="stelline" aria-label={stelle+' stelle su 3'}>{[1,2,3].map(i=><span key={i} className={accese>=i?'presa':''}>★</span>)}</div>
    </div>
    <Palco felice={stelle>0} salto={stelle>0}/>
    <footer>
      <p>{!stelle?'Basta una stella per passare.':finale?'40 livelli. Otto storie. E ora le costellazioni.':allenamento?'Tre equilibri su tre.':
        riepilogo.cartaNuova?'Hai trovato una nuova carta!':dopo?'Tra poco · '+GIOCHI[dopo.gioco].titolo:''}</p>
      <button className="sipario" onClick={riepilogo.cartaNuova?()=>apri(true):stelle&&!allenamento?onEsci:onAncora}>{allenamento?'Ancora':!stelle?'Riprova':riepilogo.cartaNuova?'Apri la carta':finale?'Al titolo':'Avanti'}<Icona nome="freccia"/></button>
      <button className="ripeti" onClick={stelle&&!allenamento?onAncora:(onCasa??onEsci)}>{stelle&&!allenamento?'Rigioca':'Esci'}</button>
    </footer>
  </section>;
}
