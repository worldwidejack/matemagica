import { useState } from 'react';
import { GIOCHI } from '@/games/registro';
import { SENTIERO, livelliTappa } from '@/content/sentiero';
import { StoriaSchermo } from './Schede';
import type { FinePartita } from '@/engine/partita';
import type { RiepilogoPartita } from '@/profilo/store';
import { Icona } from './kit';
import { Suoni } from './Suoni';
import { Azione } from '@/viaggio/Viaggio';
import { Mondo } from '@/viaggio/Mondo';
import { titolo, traguardo } from '@/viaggio/capitoli';
import { primoAccordo } from '@/viaggio/partitura';
import { Micio } from '@/citta/Attori';
import { useProfilo } from '@/profilo/store';
import { livelloCorrente } from './progressi';

export function FineLuogo({
  luogo,
  fine,
  riepilogo,
  onAncora,
  onEsci,
  onCasa,
  allenamento,
}: {
  luogo: number;
  vittorie: number;
  fine: FinePartita;
  riepilogo: RiepilogoPartita;
  onAncora: () => void;
  onEsci: () => void;
  onCasa?: () => void;
  allenamento?: boolean;
}) {
  const { stelle } = fine;
  const [carta, apri] = useState(false);
  const livello = SENTIERO[luogo]!;
  const capitolo = livello.tappa;
  const storia = livello.storia;
  const presa = useProfilo((p) => !!storia && p.carte.includes(storia));
  const dopo = SENTIERO[luogo + 1];
  const passo = livelliTappa(capitolo).indexOf(livello) + 1;
  const ultima = dopo?.tappa !== capitolo;
  const tappaAttuale = useProfilo((p) => SENTIERO[livelloCorrente(p.stelleLivelli)]!.tappa);
  const prossimoCapitolo = ultima && dopo && tappaAttuale === dopo.tappa;
  const vinto = stelle > 0 && !allenamento;
  const finale = luogo === 39 && vinto;
  const primo = primoAccordo();
  const titoloEsito = !stelle
    ? 'Un altro giro?'
    : allenamento
      ? 'In equilibrio!'
      : finale
        ? 'Tutto il cielo suona'
        : luogo === 0
          ? primo + ' + ' + (7 - primo) + ' = 7'
          : traguardo(capitolo, passo);
  const sottotitolo = !stelle
    ? 'Basta una stella per passare.'
    : allenamento
      ? 'Tre equilibri su tre.'
      : finale
        ? '40 livelli, otto storie. Suona le sette luci.'
        : luogo === 0
          ? 'Suona le sette luci sulla luna.'
          : riepilogo.cartaNuova
            ? 'Una storia in più nelle tue carte.'
            : titolo(capitolo);
  if (carta && storia) {
    return (
      <StoriaSchermo
        id={storia}
        nuova={!!riepilogo.cartaNuova}
        onAvanti={() => {
          window.scrollTo(0, 0);
          onEsci();
        }}
      />
    );
  }
  return (
    <section className="vi vi-esito">
      <div className="vi-corpo">
        <header className="vi-header">
          <button onClick={onCasa ?? onEsci} aria-label="Esci">
            <Icona nome="chiudi" />
          </button>
          <small>
            {allenamento ? 'Sala giochi' : finale ? 'Finale' : 'Livello ' + livello.numero + (vinto ? ' superato' : '')} <b>✦</b>{' '}
            {fine.punteggio} punti
          </small>
          <Suoni />
        </header>
        <div>
          <div className="vi-stelle" aria-label={stelle + ' stelle su 3'}>
            {[1, 2, 3].map((i) => (
              <span key={i} style={{ animationDelay: i * 110 + 'ms' }}>
                {stelle >= i ? '★' : '☆'}
              </span>
            ))}
          </div>
          <h1>{titoloEsito}</h1>
        </div>
        {vinto ? (
          <Mondo capitolo={capitolo} passi={passo} nuovo />
        ) : (
          <div className="vi-micio">
            <Micio posa={stelle ? 'complice' : 'oops'} inGiro />
          </div>
        )}
        <div className="vi-bottom">
          <p className="vi-sub">{sottotitolo}</p>
          <Azione
            sopra={
              vinto
                ? !ultima
                  ? 'Prossimo · Livello ' + dopo.numero
                  : !prossimoCapitolo
                    ? 'Capitolo completo'
                    : finale || capitolo > 8
                      ? 'Oltre il viaggio'
                      : 'Prossimo capitolo'
                : 'Sul filo' === livello.nome
                  ? 'Sul filo'
                  : 'Livello ' + livello.numero
            }
            testo={
              vinto
                ? ultima
                  ? prossimoCapitolo
                    ? titolo(capitolo + 1)
                    : 'Torna al viaggio'
                  : GIOCHI[dopo!.gioco].titolo
                : stelle
                  ? 'Ancora'
                  : 'Riprova'
            }
            scegli={vinto ? onEsci : onAncora}
          />
          <div className="vi-nav">
            {vinto && !ultima && (
              <button onClick={onCasa}>
                <Icona nome="mappa" />
                Viaggio
              </button>
            )}
            {presa && vinto && (
              <button onClick={() => apri(true)}>
                <Icona nome="carte" />
                {riepilogo.cartaNuova ? 'Nuova carta' : 'Leggi la carta'}
              </button>
            )}
            <button onClick={vinto ? onAncora : (onCasa ?? onEsci)}>{vinto ? 'Rigioca' : 'Esci'}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
