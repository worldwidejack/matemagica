import { useState } from 'react';
import { GattoFine, GattoVivo } from '@/anim/Attore';
import { suona } from '@/audio/sfx';
import { Bottone, Icona } from '@/ui/kit';
import { Coriandoli } from '@/ui/Coriandoli';
import { useProfilo } from '@/profilo/store';
import { Suoni } from '@/ui/Suoni';
import type { Op } from '@/games/bersaglio/logica';
import { applica, combina, ENIGMI, iniziali, SEGNI, soluzioni, type Enigma, type Tessera } from './strade';
import './due.css';

type Scena = 'invito' | 'primo' | 'passa' | 'secondo' | 'finale';
type Fotografia = { t: Tessera[]; conto: string };

export function DueStrade({ onEsci }: { onEsci: () => void }) {
  const fatte = useProfilo(p => p.strade);
  const segna = useProfilo(p => p.segnaStrade);
  const [indice, setIndice] = useState(() => new URLSearchParams(location.search).has('due')
    ? 0 : Math.max(0, ENIGMI.findIndex(e => !fatte.includes(e.meta))));
  const [scena, cambia] = useState<Scena>('invito');
  const [prima, setPrima] = useState<Tessera>();
  const [seconda, setSeconda] = useState<Tessera>();
  const enigma = ENIGMI[indice]!;
  const { meta, numeri } = enigma;
  const uguali = prima && seconda && prima.chiave === seconda.chiave;
  const turno = scena === 'primo' || scena === 'secondo';
  const finale = scena === 'finale';
  const vai = (s: Scena) => { cambia(s); window.scrollTo(0, 0); };
  const altro = () => {
    let prossimo = (indice + 1) % ENIGMI.length;
    for (let k = 1; k < ENIGMI.length; k++) {
      const i = (indice + k) % ENIGMI.length;
      if (!fatte.includes(ENIGMI[i]!.meta)) { prossimo = i; break; }
    }
    setIndice(prossimo);
    setPrima(undefined);
    setSeconda(undefined);
    vai('primo');
  };
  return (
    <section className={'due cielo-stellato' + (turno ? ' due-partita' : '')}>
      <header className="flex items-center justify-between">
        <button onClick={onEsci} className="grid size-11 place-items-center" aria-label="Esci dal gioco in due"><Icona nome="chiudi" /></button>
        <span className="titolo font-bold text-xl">{turno ? 'Due strade' : 'Matemagica'}</span>
        <Suoni />
      </header>
      <div className="due-scena" aria-hidden>
        <div className="due-bosco" style={{ backgroundImage: 'url(/paese/p' + (indice % 8 + 1) + '.webp)' }} />
        <div className="due-luna titolo" key={meta}>{meta}</div>
        <div className="due-micio">
          {finale || scena === 'passa' ?
            <GattoFine key={scena} stelle={finale && !uguali ? 3 : 1} altezza={102} /> :
            <GattoVivo altezza={turno ? 78 : 110} />}
        </div>
      </div>
      {turno ? (
        <Turno key={scena + indice} enigma={enigma} numero={scena === 'primo' ? 1 : 2}
          escludi={scena === 'secondo' ? prima?.chiave : undefined}
          onFine={(risultato) => {
            if (scena === 'primo') {
              setPrima(risultato);
              suona('livello');
              vai('passa');
            } else {
              if (prima && prima.chiave !== risultato.chiave) segna(meta);
              setSeconda(risultato);
              suona(prima?.chiave === risultato.chiave ? 'livello' : 'festa');
              vai('finale');
            }
          }} />
      ) : (
        <div className="due-foglio animate-sale" key={scena} aria-live="polite">
          {scena === 'invito' && <>
            <span className="occhiello">{fatte.length ? 'Enigmi risolti · ' + fatte.length + ' di ' + ENIGMI.length : 'Una partita in due'}</span>
            <h1>Due strade</h1>
            <div className="due-mazzo" aria-label={'Tessere ' + numeri.join(', ')}>
              {numeri.map(n => <span className="tessera" key={n}>{n}</span>)}
            </div>
            <p>Arrivate a <b>{meta}</b> usando tutti e quattro i numeri. Uno alla volta, sullo stesso telefono.</p>
            <p>Riuscite a farlo in due modi diversi?</p>
            <Bottone freccia onClick={() => vai('primo')}>Comincio io</Bottone>
          </>}
          {scena === 'passa' && <>
            <span className="occhiello">Primo turno completato</span>
            <h1>Passa il telefono!</h1>
            <p>Il gatto ha nascosto il primo conto.</p>
            <p>Ora tocca a chi è con te. Stessi numeri, stesso traguardo. Le due soluzioni si scoprono alla fine.</p>
            <Bottone freccia onClick={() => vai('secondo')}>Tocca a me</Bottone>
          </>}
          {finale && prima && seconda && <>
            {!uguali && <Coriandoli quanti={76} />}
            <span className="occhiello">{uguali ? 'Ci siete arrivati entrambi' : 'Enigmi risolti · ' + fatte.length + ' di ' + ENIGMI.length}</span>
            <h1>{uguali ? 'Stessa idea!' : 'Due strade diverse!'}</h1>
            {[prima, seconda].map((t, i) => <div key={i} className="due-conto">
              <small>{i === 0 ? 'Primo turno' : 'Secondo turno'}</small>
              <strong className="titolo">{t.testo} = {meta}</strong>
            </div>)}
            <p>{uguali ? 'Avete trovato lo stesso conto. Ne cercate un altro insieme?' : fatte.length === ENIGMI.length ? 'Tutti e dodici! Quale vi ha fatto discutere di più?' : 'Voi da quale numero siete partiti?'}</p>
            <Bottone freccia onClick={uguali ? () => vai('secondo') : altro}>
              {uguali ? 'Cambiamo strada' : fatte.length === ENIGMI.length ? 'Un altro giro' : 'Un altro numero'}
            </Bottone>
            <button className="min-h-11 font-extrabold text-panna-100" onClick={uguali ? altro : onEsci}>
              {uguali ? 'Passa al numero successivo' : 'Torna al viaggio'}
            </button>
          </>}
        </div>
      )}
    </section>
  );
}

function Turno({ enigma, numero, escludi, onFine }: {
  enigma: Enigma; numero: number; escludi?: string; onFine: (risultato: Tessera) => void;
}) {
  const [passi, setPassi] = useState<Fotografia[]>(() => [{ t: iniziali(enigma), conto: '' }]);
  const [indice, scegli] = useState<number>();
  const [op, segno] = useState<Op>();
  const [messaggio, avvisa] = useState('');
  const [aiuto, indica] = useState(false);
  const { t, conto } = passi[passi.length - 1]!;
  const a = indice === undefined ? undefined : t[indice];
  const finito = t.length === 1;
  const pulisci = () => { scegli(undefined); segno(undefined); avvisa(''); indica(false); };
  const indietro = () => {
    suona('tap');
    if (!a && passi.length > 1) setPassi(passi.slice(0, -1));
    pulisci();
  };
  const tocca = (j: number) => {
    if (finito) return;
    if (indice === j || indice === undefined || !op || !a) {
      suona('tap');
      pulisci();
      if (indice !== j) scegli(j);
      return;
    }
    const b = t[j]!;
    const esito = combina(a, op, b);
    if (!esito) {
      suona('sbagliato');
      avvisa(op === '÷' ? 'Dividi senza resto, per un numero maggiore di 1.' : 'Parti dal numero più grande. Il risultato deve superare zero.');
      return;
    }
    const nuove = applica(t, {i: indice, j, op, esito});
    if (nuove.length === 1 && esito.n === enigma.meta) return onFine(esito);
    suona(nuove.length === 1 ? 'sbagliato' : 'giusto', passi.length / 4);
    setPassi([...passi, { t: nuove, conto: a.n + ' ' + op + ' ' + b.n + ' = ' + esito.n }]);
    pulisci();
  };
  const aiuta = () => {
    const m = soluzioni(t, enigma.meta, escludi).next().value?.[0];
    suona('tap');
    scegli(undefined);
    segno(undefined);
    if (!m) return avvisa('Da qui serve un passo indietro. Annulla una mossa.');
    const x = t[m.i]!.n;
    const y = t[m.j]!.n;
    avvisa(aiuto ? 'Prova ' + x + ' ' + m.op + ' ' + y + '.' : 'Metti insieme il ' + x + ' e il ' + y + '. Con che segno?');
    indica(true);
  };
  return (
    <div className="due-foglio due-tavolo animate-sale">
      <span className="occhiello">Turno {numero} di 2 · {finito ? 'Tre mosse' : 'Mossa ' + passi.length + ' di 3'}</span>
      <h1>Arriva a {enigma.meta}</h1>
      <div className="due-calcolo titolo" aria-live="polite">
        {a ? a.n + ' ' + (op ?? '…') + ' ?' : conto || 'Usa tutte le tessere'}
      </div>
      <div className="due-mazzo" key={passi.length}>
        {t.map((x, i) => <button key={i} className="tessera" data-lunga={x.n >= 100} aria-pressed={i === indice} disabled={finito} onClick={() => tocca(i)}>{x.n}</button>)}
      </div>
      <div className="due-segni">
        {SEGNI.map(s => <button key={s} disabled={finito} onClick={() => {
          suona('tap');
          if (!a) return avvisa('Prima scegli una tessera in alto.');
          avvisa('');
          segno(op === s ? undefined : s);
        }} aria-pressed={s === op}>{s}</button>)}
      </div>
      <p className="due-spiega" role="status">{messaggio || (finito ? 'Quasi! Prova a cambiare l’ultima mossa.' : !a ? 'Tocca un numero, un segno e un altro numero.' : !op ? 'Scegli un segno.' : 'Ora tocca il secondo numero.')}</p>
      <div className="flex justify-around">
        <button onClick={indietro} disabled={!a && passi.length === 1} className="due-azione">↶ Annulla</button>
        <button onClick={aiuta} className="due-azione">✦ {aiuto ? 'Quale segno?' : 'Un indizio'}</button>
      </div>
    </div>
  );
}
