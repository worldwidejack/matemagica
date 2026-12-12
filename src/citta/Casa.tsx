import { useEffect, useRef, useState } from 'react';
import { Icona } from '@/ui/kit';
import { Suoni } from '@/ui/Suoni';
import { suona } from '@/audio/sfx';
import { useProfilo } from '@/profilo/store';
import { livelloAperto, livelloCorrente } from '@/ui/progressi';
import { SENTIERO, nomeTappa, type Livello } from '@/content/sentiero';
import { GIOCHI } from '@/games/registro';
import { Freccia, Micio, Passero } from './Attori';

type Viaggio = { entra: (l: Livello) => void; indietro: () => void };
const capitoli = ['I tetti in bilico', 'La via degli archi', 'Il mercato delle forme', 'La piazza dei segni', 'Il giardino a spirale', 'La ruota del tempo', 'Il porto di Archimede', 'L’osservatorio'];
export const capitolo = (t: number) => capitoli[t - 1] ?? nomeTappa(t);

export function Scena({ notte, velo = false }: { notte: boolean; velo?: boolean }) {
  return <div aria-hidden className={'quinta' + (notte?' notte':'') + (velo?' velata':'')}>
    <div className="buio" />
    {[12,35,78,87,20,61,72,5].map((x,i) => <i key={i} style={{left:x+'%',top:[27,38,12,32,55,26,63,46][i]+'%',animationDelay:(-i*.67)+'s'}}/>)}
  </div>;
}

export function Palco({ felice = false, sguardo = 1, salto = false, onTocco }: {
  felice?: boolean; sguardo?: number; salto?: boolean; onTocco?: () => void;
}) {
  return <div className="palco">
    <div className="pennone"/>
    <div className="dondolo">
      <Freccia/>
      <div className="divo"><Micio sguardo={sguardo} umore={felice?'felice':'attento'} salta={salto}/></div>
      <div className={'comparsa'+(salto?' vola':'')}><Passero verso={-1}/></div>
    </div>
    {onTocco && <button className="solletico" onClick={onTocco} aria-label="Fai saltare il gatto"/>}
  </div>;
}

export function Casa({ entra, mappa, oggi, libreria, profilo }: Pick<Viaggio,'entra'> & {
  mappa: () => void; oggi: () => void; libreria: () => void; profilo: () => void
}) {
  const stelle = useProfilo(p => p.stelleLivelli);
  const record = useProfilo(p => p.record.stormo);
  const corrente = livelloCorrente(stelle);
  const [sera, setSera] = useState(false);
  const [volo, setVolo] = useState(false);
  const l = SENTIERO[record === undefined ? 0 : corrente]!;
  const nuovo = l.numero === 1;
  const [lancio, setLancio] = useState(false);
  const timer = useRef<number>(0);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  function tocca(gioca: boolean) {
    if (lancio) return;
    if (gioca) setLancio(true);
    else setSera(!sera);
    setVolo(true);
    suona(gioca?'livello':'cip');
    window.clearTimeout(timer.current);
    timer.current=window.setTimeout(()=> {
      setVolo(false);
      if (gioca) entra(l);
    }, gioca ? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 460) : 790);
  }
  return <div className={'citta casa'+(lancio?' lancio':'')}>
    <Scena notte={sera}/>
    <div className="testata">
      <button onClick={profilo} aria-label="Profilo e impostazioni"><Icona nome="persona"/></button>
      <Suoni/>
    </div>
    <h1 className="insegna"><img alt="Matemagica" src="/citta/marca.webp" draggable={false}/></h1>
    <Palco felice={volo} sguardo={sera?-1:1} salto={volo} onTocco={()=>tocca(false)}/>
    <div className="platea">
      <button className="sipario" onClick={()=>tocca(true)}>
        <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden><path fill="currentColor" d="M3 4Q3 0 7 2L22 12Q25 14 22 16L7 26Q3 28 3 24Z"/></svg>
        {nuovo?'Gioca':corrente===40?'Tra le stelle':'Continua'}
      </button>
      {!nuovo && <span className="prossima">Livello {l.numero} · {GIOCHI[l.gioco].titolo}</span>}
    </div>
    <nav className="buca">
      <button onClick={mappa}><Icona nome="mappa"/>Viaggio</button>
      <button onClick={oggi}><Icona nome="calendario"/>Sfida di oggi</button>
      <button onClick={libreria}><Icona nome="fulmine"/>Giochi</button>
    </nav>
  </div>;
}

const nodi = [[22,82],[64,72],[80,48],[39,39],[25,15]];
export function Mappa({ entra, indietro }: Viaggio) {
  const stelle = useProfilo(p=>p.stelleLivelli);
  const qui = livelloCorrente(stelle);
  const aperta = Math.floor(qui / 5);
  const [pagina, vai] = useState(aperta);
  const [scelta, scegli] = useState(qui);
  const giro = (p:number) => {
    suona('tap'); vai(p); scegli(p === aperta ? qui : p * 5);
  };
  const livello = SENTIERO[scelta]!;
  return <div className="citta mappa">
    <Scena notte velo/>
    <header className="testata">
      <button onClick={indietro} aria-label="Torna al titolo"><Icona nome="indietro"/></button>
      <strong>Il viaggio</strong>
      <button onClick={()=>giro(aperta)} aria-label="Torna alla tappa in corso"><Icona nome="mappa"/></button>
    </header>
    <div className="capitolo">
      <button aria-label="Tappa precedente" disabled={!pagina} onClick={()=>giro(pagina-1)}><Icona nome="indietro"/></button>
      <div><small>{pagina<8?'Tappa '+(pagina+1)+' di 8':'Costellazione '+(pagina-7)}</small><h1>{capitolo(pagina+1)}</h1></div>
      <button aria-label="Tappa successiva" disabled={pagina>=aperta} onClick={()=>giro(pagina+1)}><Icona nome="freccia"/></button>
    </div>
    <div className="orbita" key={pagina}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d="M22 82Q38 85 64 72C103 53 73 36 39 39C20 39 10 23 25 15" stroke="#fff3cd" opacity=".8" strokeWidth="1.2" strokeDasharray=".1 3" strokeLinecap="round" fill="none"/>
      </svg>
      {SENTIERO.slice(pagina*5,pagina*5+5).map((l,i)=>{
        const j = l.numero-1;
        const n = stelle[l.id] ?? 0;
        const chiuso = !livelloAperto(j,stelle);
        return <button key={j} className={'pianeta '+(j===scelta?'acceso':'')}
          style={{left:nodi[i]![0]+'%',top:nodi[i]![1]+'%'}} aria-pressed={scelta===j}
          aria-label={'Livello '+l.numero+' · '+GIOCHI[l.gioco].titolo+(n?' · '+n+' stelle':'')}
          onClick={()=>{suona('tap');scegli(j)}} disabled={chiuso}>
          <span className="orb-anello" aria-hidden/>
          {chiuso ? <Icona nome="lucchetto"/> : l.numero}
          {n>0 && <span className="valore">{'★'.repeat(n)}</span>}
        </button>
      })}
    </div>
    <footer><p>Livello {livello.numero} · {GIOCHI[livello.gioco].titolo}</p>
      <button className="sipario" onClick={()=>entra(livello)}>{stelle[livello.id]?'Rigioca':'Gioca'}<Icona nome="freccia"/></button>
    </footer>
  </div>;
}
