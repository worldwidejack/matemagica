import { useEffect, useRef, useState } from 'react';
import { menoMovimento } from '@/anim/orologio';
import type { PuzzleGame, PuzzleViewProps } from '@/engine/cartuccia';
import { SCOSSA } from '@/engine/partita';
import { Tastierino } from '@/games/_comune/Tastierino';
import { aiuti, genera, soluzione, type RoundRegola } from './logica';
import './stile.css';

const nCifre = (n: number) => String(Math.abs(n)).length;

/** La sequenza con la casella «?» che mostra quello che si scrive sul tastierino. */
function Vista({ round, onTry, locked, sbagli, risolto }: PuzzleViewProps<RoundRegola, number>) {
  const [valore, setValore] = useState('');
  const casella = useRef<HTMLSpanElement>(null);
  const visti = useRef(sbagli);
  const maxT = Math.max(...round.termini.map(nCifre));
  const corpoBox = maxT <= 2 ? 'text-2xl' : maxT <= 3 ? 'text-xl' : 'text-lg';
  const n = round.termini.length + 1;

  // Sbagliato: la casella trema e si svuota.
  useEffect(() => {
    if (sbagli <= visti.current) return;
    visti.current = sbagli;
    if (!menoMovimento()) casella.current?.animate(SCOSSA, { duration: 400, easing: 'ease-in-out' });
    setValore('');
  }, [sbagli]);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-center text-panna-100/60">Scrivi il numero che viene dopo</p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {round.termini.map((t, i) => (
          <span
            key={i}
            className={`rounded-2xl bg-panna-100 px-2.5 py-2.5 text-center ${corpoBox} min-w-[44px] titolo font-semibold tabular-nums text-inchiostro ${risolto ? 'regola-onda' : ''}`}
            style={risolto ? { animationDelay: `${i * 70}ms` } : undefined}
          >
            {t}
          </span>
        ))}
        <span
          ref={casella}
          aria-live="polite"
          className={`block min-w-[56px] rounded-2xl border-2 px-2.5 py-2.5 text-center ${corpoBox} titolo font-semibold tabular-nums ${
            risolto
              ? 'regola-onda border-oro-400 bg-oro-400/15 text-oro-400'
              : valore
                ? 'border-oro-400 bg-oro-400/15 text-oro-400'
                : 'border-dashed border-oro-500/60 text-oro-400/60'
          }`}
          style={risolto ? { animationDelay: `${(n - 1) * 70}ms` } : undefined}
        >
          {risolto ? round.risposta : valore || '?'}
        </span>
      </div>

      <Tastierino
        valore={valore}
        onCambia={setValore}
        onInvia={() => onTry(Number(valore))}
        disabilitato={locked || risolto}
        // Una cifra più del termine più grande: il limite non tradisce la risposta.
        maxCifre={Math.max(maxT + 1, nCifre(round.risposta))}
      />
    </div>
  );
}

export const trovaLaRegola: PuzzleGame<RoundRegola, number> = {
  id: 'regola',
  mode: 'puzzle',
  title: 'Trova la regola',
  hint: 'Scrivi il numero che viene dopo.',
  generate: genera,
  View: Vista,
  check: (r, n) => n === r.risposta,
  aiuti,
  soluzione,
  roundPerPartita: 4,
  fluido: true,
};
