import { useState } from 'react';
import { menoMovimento } from '@/anim/orologio';
import { suona } from '@/audio/sfx';
import type { ArcadeGame, ArcadeViewProps } from '@/engine/cartuccia';
import { genera, giusta, maggiore, MAX_H, tempo, testoArea, type Figura, type Indice, type RoundSpazio } from './logica';

/** Lato del quadretto e foglio (10 × 5 quadretti, più un margine), in unità del disegno. */
const U = 32;
const COLONNE = 10;
const MARGINE = 8;
const LARGO = COLONNE * U + MARGINE * 2; // 336
const ALTO = MAX_H * U + MARGINE * 2; // 176

/** Tutte le righe della carta in un solo tracciato. */
const RIGHE = [
  ...Array.from({ length: COLONNE + 1 }, (_, i) => `M${MARGINE + i * U} ${MARGINE}V${ALTO - MARGINE}`),
  ...Array.from({ length: MAX_H + 1 }, (_, i) => `M${MARGINE} ${MARGINE + i * U}H${LARGO - MARGINE}`),
].join('');

function Foglio({ figura, esito }: { figura: Figura; esito: 'maggiore' | 'errore' | 'altra' | null }) {
  const x0 = MARGINE + Math.floor((COLONNE - figura.w) / 2) * U;
  const y0 = MARGINE + (Math.floor((MAX_H - figura.h) / 2) + figura.h) * U;
  const punti = figura.punti.map(([x, y]) => `${x0 + x * U},${y0 - y * U}`).join(' ');
  const cx = x0 + (figura.w * U) / 2;
  const cy = y0 - (figura.h * U) / 2;
  const area = testoArea(figura.area);
  const targa = 26 + area.length * 16;
  const colore =
    esito === 'maggiore' ? 'fill-oro-400' : esito === 'errore' ? 'fill-pericolo-400' : 'fill-azzurro';
  return (
    <svg viewBox={`0 0 ${LARGO} ${ALTO}`} className="block max-h-[23dvh] w-full" aria-hidden>
      <polygon points={punti} className={colore} />
      {/* Le righe passano sopra la figura: chi vuole conta i quadretti. */}
      <path d={RIGHE} className="fill-none stroke-inchiostro/30" strokeWidth={1.25} />
      <polygon points={punti} className="fill-none stroke-inchiostro" strokeWidth={3.5} strokeLinejoin="round" />
      {esito && (
        <g>
          <rect x={cx - targa / 2} y={cy - 21} width={targa} height={42} rx={21} className="fill-inchiostro" />
          <text
            x={cx}
            y={cy + 10}
            textAnchor="middle"
            className={`titolo ${esito === 'maggiore' ? 'fill-oro-400' : 'fill-panna-50'}`}
            fontSize={29}
            fontWeight={800}
          >
            {area}
          </text>
        </g>
      )}
    </svg>
  );
}

/**
 * «Chi copre di più?»: due figure sulla stessa carta a quadretti, una sopra l'altra.
 * Si tocca la più estesa; dopo la risposta ognuna mostra quanti quadretti copre.
 */
function Vista({ round, onAnswer, locked, given, correct }: ArcadeViewProps<RoundSpazio, Indice>) {
  const [meno] = useState(menoMovimento);
  const feedback = correct !== null;
  const vincente = maggiore(round);

  const carta = (i: Indice) => {
    const vince = feedback && i === vincente;
    const errore = feedback && !correct && given === i;
    const esito = !feedback ? null : vince ? 'maggiore' : errore ? 'errore' : 'altra';
    const nome = i === 0 ? 'Figura sopra' : 'Figura sotto';
    return (
      <button
        type="button"
        aria-disabled={locked}
        aria-label={feedback ? `${nome}: ${testoArea(round.figure[i].area)} quadretti` : nome}
        onPointerDown={() => {
          if (!locked) suona('tap');
        }}
        onClick={() => {
          if (!locked) onAnswer(i);
        }}
        className={[
          'w-full touch-manipulation overflow-hidden rounded-2xl border-2 bg-panna-50 select-none',
          vince
            ? 'border-oro-400 shadow-[0_0_24px_var(--color-oro-500)]'
            : errore
              ? 'border-pericolo-400'
              : 'border-panna-200',
          vince && !meno ? 'animate-pop' : '',
          locked || meno ? '' : 'transition-transform duration-100 active:scale-[0.98]',
        ].join(' ')}
      >
        <Foglio figura={round.figure[i]} esito={esito} />
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-2.5 text-center">
      <h2 className="titolo text-[1.35rem] leading-tight font-bold text-panna-50">Quale copre più quadretti?</h2>
      {carta(0)}
      {carta(1)}
      <p className="text-base leading-tight font-bold text-panna-50">Tocca la figura più grande.</p>
    </div>
  );
}

export const chiCopre: ArcadeGame<RoundSpazio, Indice> = {
  id: 'spazio',
  mode: 'arcade',
  title: 'Chi copre di più?',
  hint: 'Tocca la figura che copre più quadretti.',
  generate: genera,
  View: Vista,
  check: giusta,
  timeFor: tempo,
  roundPerPartita: 8,
  fluido: true,
  // Un attimo in più degli altri: si leggono le due aree.
  reazione: (ok) => (ok ? 1000 : 1700),
};
