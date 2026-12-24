import type { ArcadeGame, ArcadeViewProps } from '@/engine/cartuccia';
import { menoMovimento } from '@/anim/orologio';
import { formatta, genera, rivela, tempo, type RoundStima } from './logica';
import './stile.css';

/**
 * «Stima lampo»: sotto il calcolo tre pulsanti coi tre valori, in ordine crescente.
 * Un tocco è la risposta. Niente si accende prima.
 */
function Vista({ round, onAnswer, locked, given, correct }: ArcadeViewProps<RoundStima, number>) {
  const feedback = correct !== null;
  const fermo = menoMovimento();
  // Si mostrano in ordine di valore; la risposta resta l'indice del quesito.
  const ordine = round.opzioni.map((o, i) => ({ o, i })).sort((a, b) => a.o - b.o);

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col justify-center gap-10">
      <div className="text-center">
        {round.sopra && <p className="mb-2 text-xl text-panna-100/75">{round.sopra}</p>}
        <p className="titolo text-[clamp(2.8rem,15vw,4.4rem)] leading-none font-semibold tabular-nums">{round.testo}</p>
        {round.formula && <p className="mt-3 text-base text-panna-100/70 tabular-nums">{round.formula}</p>}
        <p className={`mt-3 text-xl ${feedback ? 'text-panna-100/80' : 'text-panna-100/70'}`}>
          {feedback ? rivela(round) : (round.domanda ?? '≈ quanto, più o meno?')}
        </p>
      </div>

      <div className="grid w-full max-w-[420px] grid-cols-3 gap-2 self-center select-none">
        {ordine.map(({ o, i }) => {
          const giusta = feedback && i === round.giusta;
          const sbagliata = feedback && correct === false && given === i;
          const anim = fermo ? '' : giusta && correct === true ? 'stima-rimbalzo' : sbagliata ? 'stima-scossa' : '';
          return (
            <button
              key={o}
              type="button"
              disabled={locked || feedback}
              onClick={() => onAnswer(i)}
              className={[
                'flex h-24 min-w-0 touch-manipulation flex-col items-center justify-center rounded-2xl border-[3px]',
                anim,
                giusta
                  ? correct === true
                    ? 'border-oro-600 bg-oro-400 text-inchiostro shadow-[0_0_26px_var(--color-oro-500)]'
                    : 'border-turchese-500 bg-turchese-400 text-inchiostro shadow-[0_0_26px_var(--color-turchese-400)]'
                  : sbagliata
                    ? 'border-pericolo-400 bg-pericolo-600/40 text-panna-50'
                    : 'border-panna-100 bg-notte-700 text-panna-50 shadow-[0_5px_0_var(--color-notte-950)] active:translate-y-[3px] active:shadow-none',
              ].join(' ')}
            >
              <span className="titolo text-[1.7rem] leading-none font-semibold tabular-nums">{formatta(o)}</span>
              {round.unita && <span className="mt-1 text-sm leading-4 opacity-70">{round.unita}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const stimaLampo: ArcadeGame<RoundStima, number> = {
  id: 'stima',
  mode: 'arcade',
  title: 'Stima lampo',
  hint: 'Tocca la risposta più vicina.',
  generate: genera,
  View: Vista,
  check: (r, i) => i === r.giusta,
  timeFor: (r, d, n) => tempo(d, r, n),
  roundPerPartita: 8,
  fluido: true,
  reazione: (giusta) => (giusta ? 750 : 1300),
};
