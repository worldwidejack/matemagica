import { useEffect, useRef, useState } from 'react';
import { menoMovimento } from '@/anim/orologio';
import type { PuzzleGame, PuzzleViewProps } from '@/engine/cartuccia';
import { SCOSSA } from '@/engine/partita';
import { Display, Tastierino } from '../_comune/Tastierino';
import { suona } from '@/audio/sfx';
import { FORME, aiuti, genera, scriviNumero, soluzione, type Bilancia, type Piatto, type RoundBilancia } from './logica';

const controlla = (r: RoundBilancia, n: number) => n === r.pesi[r.chiesta];

// ── Gli indizi ───────────────────────────────────────────────

/**
 * `compatta`: con più bilance e piatti pieni la schermata sforava i 375×812:
 * forme e piatti più bassi (già con due bilance, perché sotto c'è il tastierino).
 */
function Forma({simbolo}:{simbolo:typeof FORME[number]}) {
  const indice=FORME.indexOf(simbolo);
  return <span className={'vi-forma vi-forma-'+indice} role="img" aria-label={['Triangolo','Quadrato','Cerchio'][indice]}>
    <span className="sr-only">{simbolo}</span>
  </span>;
}

function PiattoVista({ piatto, compatta }: { piatto: Piatto; compatta: boolean }) {
  const pezzi = piatto.forme.flatMap((n, i) => Array.from({ length: n }, (_, k) => ({ k: `${i}-${k}`, f: FORME[i] })));
  return (
    <div
      className={[
        'flex flex-1 flex-wrap items-end justify-center rounded-b-[2rem] border-b-4 border-panna-200 bg-panna-100/90 pt-1.5 pb-1',
        compatta ? 'min-h-11 gap-0.5 px-1.5' : 'min-h-16 gap-1.5 px-2 pt-2',
      ].join(' ')}
    >
      {pezzi.map((p) => (
        <span key={p.k} className={`${compatta ? 'text-[1.3rem]' : 'text-[1.9rem]'} leading-none`}>
          <Forma simbolo={p.f!}/>
        </span>
      ))}
      {piatto.peso > 0 && (
        <span
          className={`rounded-lg bg-oro-500 font-black text-inchiostro tabular-nums ${compatta ? 'px-1.5 py-0.5 text-base' : 'px-2.5 py-1 text-xl'}`}
        >
          {piatto.peso}
        </span>
      )}
    </div>
  );
}

function BilanciaVista({ b, compatta }: { b: Bilancia; compatta: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex w-full items-end gap-3">
        <PiattoVista piatto={b.sinistra} compatta={compatta} />
        <PiattoVista piatto={b.destra} compatta={compatta} />
      </div>
      <div className={`w-11/12 rounded-full bg-panna-200 ${compatta ? 'h-1' : 'h-1.5'}`} />
      <div
        className={`h-0 w-0 border-x-transparent border-b-panna-200 ${compatta ? 'border-x-[9px] border-b-[10px]' : 'border-x-[16px] border-b-[22px]'}`}
      />
    </div>
  );
}

// ── La risposta: si scrive ───────────────────────────────────────────────

function Vista({ round, onTry, locked, sbagli, risolto }: PuzzleViewProps<RoundBilancia, number>) {
  const forma = FORME[round.chiesta];
  const compatta = round.bilance.length >= 2;
  const vero = round.pesi[round.chiesta] ?? 0;

  const [cifre, setCifre] = useState('');
  const [negativo, setNegativo] = useState(false);
  const [sbagliVisti, setSbagliVisti] = useState(sbagli);
  const display = useRef<HTMLDivElement>(null);

  // Risposta sbagliata: il display si svuota (e sotto, si scuote).
  if (sbagli !== sbagliVisti) {
    setSbagliVisti(sbagli);
    setCifre('');
    setNegativo(false);
  }
  useEffect(() => {
    if (sbagli > 0 && !menoMovimento()) display.current?.animate(SCOSSA, { duration: 400, easing: 'ease-in-out' });
  }, [sbagli]);

  const bloccato = locked || risolto;
  const scritto = risolto ? scriviNumero(vero) : (negativo ? '−' : '') + cifre;

  return (
    <div className={`flex select-none flex-col ${compatta ? 'gap-2' : 'gap-3'}`}>
      {round.sottoZero ? (
        <p className="text-center text-sm leading-5 text-panna-100/80">
          Una forma può pesare <b className="font-black text-oro-400">meno di zero</b>.
        </p>
      ) : (
        <p className="text-center text-sm leading-5 text-panna-100/70">Tutte le bilance sono in equilibrio.</p>
      )}
      <div className={`flex flex-col ${compatta ? 'gap-1' : 'gap-1.5'}`}>
        {round.bilance.map((b, i) => (
          <BilanciaVista key={i} b={b} compatta={compatta} />
        ))}
      </div>

      <div className="flex items-center justify-center gap-2">
        <p className="flex items-center gap-1.5 text-base font-bold whitespace-nowrap">
          Quanto pesa
          <span className="text-2xl leading-none"><Forma simbolo={forma!}/></span>?
        </p>
        {/* Il segno c'è in tutti i rompicapo "sotto zero": non svela se la risposta è negativa. */}
        {round.sottoZero && (
          <button
            type="button"
            aria-label="Cambia segno"
            aria-pressed={negativo}
            disabled={bloccato}
            onClick={() => {
              suona('tap');
              setNegativo((n) => !n);
            }}
            className="size-11 shrink-0 rounded-2xl bg-panna-200 text-2xl font-bold text-inchiostro active:scale-95 disabled:opacity-40"
          >
            ±
          </button>
        )}
        <div ref={display}>
          <Display valore={scritto} />
        </div>
      </div>

      <Tastierino
        valore={cifre}
        onCambia={setCifre}
        onInvia={() => onTry((negativo ? -1 : 1) * Number(cifre))}
        disabilitato={bloccato}
        maxCifre={2}
      />
    </div>
  );
}

export const laBilancia: PuzzleGame<RoundBilancia, number> = {
  id: 'bilancia',
  mode: 'puzzle',
  title: 'La Bilancia',
  hint: 'Scrivi quanto pesa la forma.',
  generate: genera,
  View: Vista,
  check: controlla,
  aiuti,
  soluzione,
  roundPerPartita: 3,
  fluido: true,
};
