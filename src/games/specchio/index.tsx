import { useEffect, useRef, useState } from 'react';
import { suona } from '@/audio/sfx';
import type { PuzzleGame, PuzzleViewProps } from '@/engine/cartuccia';
import { aiuti, consegna, genera, posto, riflessa, soluzione, verifica, type Asse, type RoundSpecchio } from './logica';

/**
 * «Lo specchio», solo tocchi: si accendono le caselle dall'altra parte. Quando sono
 * tante quante quelle della figura la risposta parte da sola; la scossa la dà il motore.
 *
 * Dopo un errore le caselle restano accese e si dice solo QUANTE sono fuori posto, mai
 * quali: se si spegnessero da sole le sbagliate, il gioco si risolverebbe a tentativi.
 */

/** Il tempo per ripensarci: toccare di nuovo una casella ferma la risposta. */
const ATTESA = 300;
const ROSSE = 600;

/** Due risposte sono la stessa se accendono le stesse caselle, in qualsiasi ordine. */
const chiave = (caselle: number[]) => [...caselle].sort((a, b) => a - b).join(',');

function Specchio({ asse }: { asse: Asse }) {
  const linea = {
    verticale: { x1: '50%', y1: '-2%', x2: '50%', y2: '102%' },
    orizzontale: { x1: '-2%', y1: '50%', x2: '102%', y2: '50%' },
    diagonale: { x1: '-1%', y1: '-1%', x2: '101%', y2: '101%' },
  };
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {asse === 'centro' ? (
        <circle cx="50%" cy="50%" r={9} fill="var(--color-oro-400)" stroke="var(--color-inchiostro)" strokeWidth={3} />
      ) : (
        <line {...linea[asse]} stroke="var(--color-oro-400)" strokeWidth={4} strokeDasharray="10 8" strokeLinecap="round" />
      )}
    </svg>
  );
}

function Vista({ round, onTry, locked, sbagli, risolto }: PuzzleViewProps<RoundSpecchio, number[]>) {
  const { asse, righe, colonne, figura, zona } = round;
  const [accese, setAccese] = useState<number[]>([]);
  /** Il lampo rosso dopo un errore: tutte le accese, senza dire quali sono sbagliate. */
  const [lampo, setLampo] = useState(false);
  /** Quante erano fuori posto nell'ultima risposta bocciata, e quale risposta era. */
  const [fuori, setFuori] = useState(0);
  const [bocciata, setBocciata] = useState<string | null>(null);
  const visti = useRef(sbagli);
  const acceseRif = useRef(accese);
  const onTryRif = useRef(onTry);
  useEffect(() => {
    onTryRif.current = onTry;
    acceseRif.current = accese;
  });

  // Tante quante la figura: dopo un attimo si controlla da sé. La risposta appena
  // bocciata non riparte da sola: sarebbe un secondo sbaglio per lo stesso errore.
  const ferma = bocciata !== null && chiave(accese) === bocciata;
  useEffect(() => {
    if (locked || ferma || accese.length !== figura.length) return;
    const t = window.setTimeout(() => onTryRif.current(accese), ATTESA);
    return () => window.clearTimeout(t);
  }, [accese, figura.length, locked, ferma]);

  // Sbagliato: tutto resta acceso, si conta soltanto.
  useEffect(() => {
    if (sbagli <= visti.current) return;
    visti.current = sbagli;
    const ora = acceseRif.current;
    setBocciata(chiave(ora));
    setFuori(ora.filter((i) => !round.soluzione.includes(i)).length);
    setLampo(true);
    const t = window.setTimeout(() => setLampo(false), ROSSE);
    return () => window.clearTimeout(t);
  }, [sbagli, round]);

  const tocca = (i: number) => {
    if (locked) return;
    const spegne = accese.includes(i);
    if (!spegne && accese.length >= figura.length) return;
    suona('tap', spegne ? 0.1 : 0.3);
    setLampo(false);
    setAccese(spegne ? accese.filter((x) => x !== i) : [...accese, i]);
  };

  const mostrate = risolto ? round.soluzione : accese;
  const lato = Math.max(righe, colonne) === 6 ? 50 : 58;
  const largo = colonne * lato + (colonne - 1) * 4;

  let riga = `Accese ${accese.length} di ${figura.length}`;
  if (risolto) riga = asse === 'centro' ? 'Ecco la figura girata' : 'Ecco la figura riflessa';
  else if (ferma) riga = fuori === 1 ? 'Una casella è fuori posto: quale?' : `${fuori} caselle sono fuori posto: quali?`;
  else if (fuori > 0) riga = `${riga} · prima ${fuori === 1 ? 'una era' : `${fuori} erano`} fuori posto`;

  return (
    <div className="flex w-full flex-col items-center gap-3 select-none">
      <p className="titolo text-center text-lg leading-6 text-balance text-panna-100">{consegna(asse)}</p>
      <div className="relative max-w-full" style={{ width: largo }}>
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${colonne}, minmax(0, 1fr))` }}>
          {Array.from({ length: righe * colonne }, (_, i) => {
            if (!zona.includes(i)) {
              // Chi sta proprio sullo specchio (o sotto il punto) non si usa.
              const muta = riflessa(round, i) === i;
              const colore = figura.includes(i) ? 'bg-turchese-300' : muta ? '' : 'bg-panna-100/10';
              return <div key={i} className={`aspect-square rounded-xl ${colore}`} />;
            }
            const accesa = mostrate.includes(i);
            const colore = !accesa
              ? 'border-panna-100/60 bg-panna-100/25'
              : lampo && !risolto
                ? 'border-pericolo-400 bg-pericolo-400'
                : 'animate-pop border-oro-300 bg-oro-400';
            return (
              <button
                key={i}
                type="button"
                disabled={locked}
                onClick={() => tocca(i)}
                aria-pressed={accesa}
                aria-label={posto(round, i)}
                className={`aspect-square rounded-xl border-2 ${colore}`}
              />
            );
          })}
        </div>
        <Specchio asse={asse} />
      </div>
      <p className={`min-h-6 text-center text-base ${ferma && !risolto ? 'text-pericolo-400' : 'text-panna-100'}`} aria-live="polite">
        {riga}
      </p>
    </div>
  );
}

export const loSpecchio: PuzzleGame<RoundSpecchio, number[]> = {
  id: 'specchio',
  mode: 'puzzle',
  title: 'Lo specchio',
  hint: 'Accendi le caselle riflesse nello specchio.',
  generate: genera,
  View: Vista,
  check: verifica,
  aiuti,
  soluzione,
  roundPerPartita: 3,
  fluido: true,
};
