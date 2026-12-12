import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { menoMovimento } from '@/anim/orologio';
import { accordo, suona, vibra } from '@/audio/sfx';
import { Freccia, Passero } from '@/citta/Attori';
import { Scena } from '@/citta/Casa';
import { Attore } from '@/concerto/Guida';
import { iniziali, type Tessera } from '@/due/strade';
import type { Stelle } from '@/engine/regole';
import { risultato, type Lato } from '@/games/piu-grande/logica';
import { riproduci, type Passo } from '@/notturno/salvataggi';
import { memoria } from '@/profilo/memoria';
import { useProfilo } from '@/profilo/store';
import { Icona } from '@/ui/kit';
import { Suoni } from '@/ui/Suoni';
import { vie } from './doppio';
import { daPrendere, dopo, prepara, type Giro } from './partita';
import { CHIAVE_SOSTA, riprendi, salvaSosta, type Centro, type Sosta } from './sosta';
import { Tavolo } from './Tavolo';
import './giro.css';

function Pesi({ giro, indice, scelta, scegli, avanti }: {
  giro: Giro; indice: number; scelta?: Lato; scegli: (lato: Lato) => void; avanti: () => void;
}) {
  const c = giro.confronti[indice]!;
  const corretto = daPrendere(c);
  const ok = scelta === corretto;
  const origine = useRef<HTMLSpanElement>(null);
  const arrivo = useRef<HTMLSpanElement>(null);
  const [occhi, guarda] = useState(0);
  const [ripresa] = useState(!!scelta);
  useLayoutEffect(() => {
    if (!scelta || ripresa || menoMovimento() || !origine.current || !arrivo.current) return;
    const da = origine.current.getBoundingClientRect();
    const a = arrivo.current.getBoundingClientRect();
    const x = da.left + da.width / 2 - a.left - a.width / 2;
    const y = da.bottom - a.top;
    const volo = arrivo.current.animate([
      { transform: 'translate(' + x + 'px,' + y + 'px) scale(.3)', opacity: 0 },
      { transform: 'translate(' + x * .64 + 'px,' + y * .92 + 'px) rotate(-12deg)', opacity: 1, offset: .36 },
      { transform: 'translateY(3px) scale(1.09,.92)', offset: .82 },
      { transform: 'none' },
    ], { duration: 410, delay: 180, fill: 'backwards', easing: 'ease-in-out' });
    return () => volo.cancel();
  }, [scelta, ripresa]);
  // Se si torna su un errore, la spiegazione resta finché la si conferma.
  useEffect(() => {
    if (!ok) return;
    const id = window.setTimeout(avanti, 980);
    return () => window.clearTimeout(id);
  }, [ok, avanti]);
  function scegliPeso(lato: Lato) {
    if (scelta) return;
    scegli(lato);
    suona(lato === corretto ? 'giusto' : 'sbagliato', indice * .5);
    vibra(lato === corretto ? 15 : 10);
  }
  const alto = c.a.valore < c.b.valore;
  const vinto = c[corretto].valore;
  const istruzione = c.grande ? 'più grande' : 'più piccolo';
  const largo = Math.max(c.a.testo.length, c.b.testo.length) >= 8;
  return <section className="pesi">
    <h1>Tocca il <em>{istruzione}</em></h1>
    <div className={'bilico' + (scelta ? (alto ? ' pende-dx' : ' pende-sx') : '')}>
      <div className="asta">
        <div className="equilibrista">
          <Attore inGiro tipo={scelta ? ok ? 'preso' : 'dubbio' : 'attesa'}
            sguardo={scelta ? (corretto === 'a' ? -1 : 1) : occhi}/>
        </div>
        <Freccia/>
        {(['a', 'b'] as const).map((lato, i) => {
          const e = c[lato];
          const stato = scelta ? lato === corretto ? ' preso' : lato === scelta ? ' sbagliato' : ' scartato' : '';
          return <button key={lato} className={'peso peso-' + lato + stato}
            disabled={!!scelta} aria-label={scelta ? e.testo + ' ' + risultato(e.valore) : e.testo} onClick={() => scegliPeso(lato)}
            onPointerEnter={() => guarda(i ? 1 : -1)} onPointerLeave={() => guarda(0)}
            onFocus={() => guarda(i ? 1 : -1)} onBlur={() => guarda(0)}>
            <svg viewBox="0 0 160 60" aria-hidden preserveAspectRatio="none">
              <path d="M22 60L80 1L138 60" stroke="#101332" strokeWidth="5" fill="none"/>
              <path d="M24 60L80 3L136 60" stroke="#ffba40" strokeWidth="2" fill="none"/>
              <circle cx="80" cy="5" r="7" stroke="#141035" strokeWidth="4" fill="#ffbf35"/>
            </svg>
            <span ref={lato === corretto ? origine : undefined} className={'cartello' + (largo ? ' fit' : '')}>
              {e.testo}
              {scelta && <strong>{risultato(e.valore)}</strong>}
            </span>
          </button>;
        })}
      </div>
    </div>
    <div className="raccolta" aria-live="polite">
      <div className="gettoni">{giro.numeri.map((n, i) => {
        const trovato = i < indice || (i === indice && scelta);
        return <span key={i} ref={i === indice ? arrivo : undefined} className={trovato ? 'in-tasca' : i > 1 ? 'regalo' : ''}>
          {i === giro.numeri.length - 1 && <Passero verso={-1}/>}
          {trovato || i > 1 ? n : '?'}
        </span>;
      })}</div>
      {scelta && !ok
        ? <button className="correzione" onClick={avanti}>Il {istruzione} è {vinto} <Icona nome="freccia"/></button>
        : <p>{ok ? 'Preso il ' + vinto + '!' : indice ? 'Manca un numero.' : 'Raccogli due numeri per il bersaglio.'}</p>}
    </div>
  </section>;
}

type Vittoria = Centro & { seconda?: Tessera };

function leggiPartita() {
  const testo = memoria.getItem(CHIAVE_SOSTA);
  return { testo, sosta: riprendi(useProfilo.getState().giro, testo) };
}

export function PartitaGiro({ esci }: { esci: () => void }) {
  const [{ sosta, testo }, cambia] = useState(leggiPartita);
  const { progresso, indice, scelte, banco, bis } = sosta;
  const giro = useMemo(() => prepara(progresso), [progresso]);
  const [fine, salva] = useState<Vittoria>();
  const numero = progresso.fatti + 1;
  const esiti = scelte.map((lato, i) => lato === daPrendere(giro.confronti[i]!));
  const giuste = esiti.filter(Boolean).length;
  const premio = fine ?? bis;
  if (premio) esiti.push(true);
  const prima = premio && riproduci(giro, premio.via).tessere[0];
  const altra = !!fine && !fine.seconda && !vie(iniziali(giro), giro.meta, prima).next().done;

  function allinea() {
    cambia(leggiPartita());
    salva(undefined);
  }
  useEffect(() => {
    function aggiorna(e: StorageEvent) {
      if (e.key === CHIAVE_SOSTA) allinea();
    }
    window.addEventListener('storage', aggiorna);
    return () => window.removeEventListener('storage', aggiorna);
  }, []);

  // Una scheda sospesa può ricevere il tocco o il timer prima di storage.
  // Ignora la mossa se è cambiato il giro o il tavolo da cui era partita.
  function corrente(chiusura = false) {
    // All'inizio di due giri diversi la sosta può essere vuota in entrambi.
    // L'archivio locale è sincrono, anche se storage non è ancora arrivato.
    const cambiata = memoria.getItem(CHIAVE_SOSTA) !== testo;
    if (chiusura || cambiata || testo === null) void useProfilo.persist.rehydrate();
    if (!cambiata && useProfilo.getState().giro.fatti === progresso.fatti + Number(!!premio)) return true;
    allinea();
    return false;
  }
  function modifica(campi: Partial<Sosta>) {
    if (!corrente()) return;
    const nuova = { ...sosta, ...campi };
    cambia({ sosta: nuova, testo: salvaSosta(nuova) });
  }
  function risultatoGiro(vittoria: Vittoria) {
    cambia({ sosta, testo: salvaSosta() });
    salva(vittoria);
  }
  function centro(via: Passo[]) {
    if (fine || !corrente(true)) return;
    if (bis) {
      risultatoGiro({ ...bis, seconda: riproduci(giro, via).tessere[0] });
    } else {
      const stelle = (giuste + 1) as Stelle;
      useProfilo.getState().registraPartita({
        gioco: 'bersaglio', punteggio: 100 * stelle, stelle, giuste: giuste + 1,
        risolti: 1, puliti: banco.aiuto || banco.errore ? 0 : 1, bravuraDopo: 0,
        giro: dopo(progresso, giuste, !!banco.aiuto),
      });
      risultatoGiro({ via });
    }
    vibra(22);
    accordo(bis ? 'bis' : 'centro');
  }
  function successivo() {
    allinea();
    suona('tap');
  }
  return <main className={'citta giro' + (indice === 2 ? ' al-bersaglio' : '') + (fine ? ' concluso' : '')}>
    <Scena notte={indice === 2}/>
    <header className="testata">
      <button onClick={esci} aria-label="Esci dal giro"><Icona nome="chiudi"/></button>
      <strong>Giro {numero}
        {indice < 2 && <span className="meta">Meta <em>{giro.meta}</em></span>}
        <span className="punte" aria-label={esiti.filter(Boolean).length + ' stelle su 3'}>
          {[0, 1, 2].map(i => <i key={i} className={esiti[i] ? 'oro' : esiti[i] === false ? 'persa' : ''}><Icona nome="stella"/></i>)}
        </span>
      </strong>
      <Suoni/>
    </header>
    {indice < 2 ? <Pesi giro={giro} key={indice} indice={indice} scelta={scelte[indice]}
      scegli={lato => modifica({ scelte: [...scelte, lato] })} avanti={() => modifica({ indice: indice + 1 })}/>
      : fine ? <section className="arrivo">
        <div className="trionfo"><Attore inGiro tipo="festa" numeri premio={fine.seconda ? 2 : 1}/><Freccia/></div>
        <h1>{fine.seconda ? 'Doppio centro!' : 'Centro!'}</h1>
        <div className="vie">
          {[prima, fine.seconda].map((via, i) => via && <p key={i}>{via.testo} = <em>{giro.meta}</em></p>)}
        </div>
        <button className="sipario" onClick={successivo}>Giro {numero + 1} <Icona nome="freccia"/></button>
        {altra
          ? <button className="ancora bis" onClick={() => {
              suona('cip');
              modifica({ bis: fine, banco: { mosse: [] } });
              salva(undefined);
            }}>Trova un’altra strada</button>
          : <button className="ancora" onClick={esci}>Torna a casa</button>}
      </section>
      : <Tavolo giro={giro} centro={centro} esclusa={prima} basta={() => bis && corrente() && risultatoGiro(bis)}
          banco={banco} aggiorna={banco => modifica({ banco })}/>}
  </main>;
}
