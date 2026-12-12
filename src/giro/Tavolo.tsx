import { useLayoutEffect, useRef } from 'react';
import { menoMovimento } from '@/anim/orologio';
import { accordo, suona, vibra } from '@/audio/sfx';
import { Freccia } from '@/citta/Attori';
import { Attore, useReazione } from '@/concerto/Guida';
import { combina, SEGNI, type Tessera } from '@/due/strade';
import { uguali, vie } from './doppio';
import type { Giro } from './partita';
import { riproduci, type Passo } from '@/notturno/salvataggi';
import type { Banco } from './sosta';

export function Tavolo({ giro, centro, esclusa, basta, banco, aggiorna }: {
  giro: Giro; centro: (via: Passo[]) => void; esclusa?: Tessera; basta: () => void;
  banco: Banco; aggiorna: (banco: Banco) => void;
}) {
  const { indice, segno, mosse, avviso } = banco;
  const { tessere, conto } = riproduci(giro, mosse);
  const { evento, reagisci } = useReazione('attesa');
  const a = indice === undefined ? undefined : tessere[indice];

  // Le tessere rimaste scorrono in sede. La nuova compare nel punto
  // d'incontro delle due scelte senza ritardare il prossimo tocco.
  const fila = useRef<HTMLDivElement>(null);
  const provenienza = useRef<Map<string, number>>(new Map());
  useLayoutEffect(() => {
    const posizioni = provenienza.current;
    if (!fila.current || !posizioni.size) return;
    for (const tasto of fila.current.querySelectorAll('button')) {
      const origine = posizioni.get(tasto.dataset.tessera!);
      if (origine === undefined) continue;
      const r = tasto.getBoundingClientRect();
      const dx = origine - (r.left + r.width / 2);
      tasto.animate([
        { translate: dx + 'px 0' },
        { translate: '0 0' },
      ], { duration: 230, easing: 'cubic-bezier(.15,.83,.31,1)' });
    }
    posizioni.clear();
  }, [mosse]);

  function scegli(campi: Partial<Banco> = {}) {
    aggiorna({ ...banco, indice: undefined, segno: undefined, avviso: undefined, ...campi });
  }
  function errore(testo: string, tieniPrimo = false) {
    reagisci('dubbio');
    accordo('dubbio');
    vibra(10);
    scegli({ errore: true, avviso: testo, indice: tieniPrimo ? indice : undefined });
  }
  function tocca(j: number) {
    if (indice === j) { scegli(); suona('tap'); return; }
    if (!a || indice === undefined || !segno) {
      scegli({ indice: j });
      accordo('tessera', j);
      reagisci('pensa');
      return;
    }
    const b = tessere[j]!;
    const esito = combina(a, segno, b);
    if (!esito) {
      const motivo = segno === '−' ? 'Il risultato deve essere positivo.'
        : b.n === 1 ? 'Prova un divisore maggiore di 1.' : 'Serve una divisione senza resto.';
      errore(motivo, true);
      return;
    }
    const via = [...mosse, { i: indice, j, op: segno }];
    if (tessere.length === 2) {
      if (esito.n !== giro.meta) {
        const chiusa = vie(tessere, giro.meta, esclusa).next().done;
        errore(a.n + ' ' + segno + ' ' + b.n + ' = ' + esito.n +
          (chiusa ? ' · Annulla il conto precedente.' : ' · Prova un altro segno.'));
      } else if (esclusa && uguali(esito, esclusa)) {
        errore('Stessa strada! Annulla il conto precedente.');
      } else centro(via);
      return;
    }
    if (fila.current && !menoMovimento()) {
      const posizioni = provenienza.current;
      const centri = Array.from(fila.current.children, (tasto, k) => {
        const r = tasto.getBoundingClientRect();
        const centro = r.left + r.width / 2;
        posizioni.set(tessere[k]!.chiave, centro);
        return centro;
      });
      posizioni.set(esito.chiave, (centri[indice]! + centri[j]!) / 2);
    }
    scegli({ mosse: via });
    accordo('fusione');
    vibra(12);
    reagisci('attesa');
  }
  function annulla() {
    scegli({ mosse: indice === undefined ? mosse.slice(0, -1) : mosse });
    suona('tap');
    reagisci('pensa');
  }
  function suggerisci() {
    const m = vie(tessere, giro.meta, esclusa).next().value?.[0];
    const testo = m ? 'Prova ' + tessere[m.i]!.n + ' ' + m.op + ' ' + tessere[m.j]!.n + '.'
      : 'Da qui non ci arrivi. Annulla l’ultimo conto.';
    scegli({ aiuto: true, avviso: testo });
    reagisci('aiuto');
    suona('cip');
  }
  const guida = a ? segno ? 'Scegli il secondo numero.' : 'Ora tocca un segno.'
    : conto ? 'Continua con i numeri rimasti.' : 'Tocca un numero, un segno e un altro numero.';
  return <section className="calcoli">
    <div className="obiettivo">
      <div className="guardiano">
        <Attore inGiro {...evento} sguardo={indice === undefined ? 1 : indice * 2 / (tessere.length - 1) - 1}/>
        <Freccia/>
      </div>
      <h1><span>{esclusa ? 'Di nuovo' : 'Arriva a'}</span>{giro.meta}</h1>
    </div>
    <div className="banco">
      <div className="formule" aria-live="polite">
        {esclusa && <div className="gia"><span aria-hidden>✓</span> {esclusa.testo} = {giro.meta}</div>}
        <strong>{a ? a.n + ' ' + (segno ?? '…') + ' ?' : conto || (esclusa ? 'Cambia strada!' : 'Usa tutti i numeri')}</strong>
        <p className={avviso ? 'avviso' : ''}>{avviso || guida}</p>
      </div>
      <div className="cifre" ref={fila}>
        {tessere.map((t, i) => <button key={t.chiave} data-tessera={t.chiave} onClick={() => tocca(i)} aria-pressed={i === indice}
          className={(t.segno ? 'unito' : '') + (t.n >= 1000 ? ' lungo' : '')}>{t.n}</button>)}
      </div>
      <div className="operazioni">
        {SEGNI.map((op, i) => <button key={op} disabled={!a} aria-pressed={segno === op}
          onClick={() => { scegli({ indice, segno: segno === op ? undefined : op }); accordo('segno', i); }}>{op}</button>)}
      </div>
      <footer>
        <button disabled={indice === undefined && !conto} onClick={annulla}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 9h11a6 6 0 1 1 0 12h-2M9 3 3 9l6 6"/>
          </svg>Annulla
        </button>
        {esclusa && <button className="torna" onClick={basta} aria-label="Torna al risultato">Risultato</button>}
        <button onClick={suggerisci}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M10 1C11 9 13 12 21 13 13 14 12 16 10 24 9 16 7 14 0 13 8 12 9 9 10 1M20 0Q20 4 24 4 20 5 20 9 19 5 15 4 19 4 20 0"/>
          </svg>Indizio
        </button>
      </footer>
    </div>
  </section>;
}
