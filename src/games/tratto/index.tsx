import { useEffect, useRef, useState } from 'react';
import { menoMovimento } from '@/anim/orologio';
import { suona, vibra } from '@/audio/sfx';
import type { PuzzleGame, PuzzleViewProps } from '@/engine/cartuccia';
import { aiuti, dove, genera, raggiungibili, soluzione, verifica, type RoundTratto } from './logica';
import './stile.css';

/** Quanto resta ferma la penna bloccata prima di ripartire da capo. */
const ATTESA_BLOCCO = 500;
/** La soluzione mostrata a chi salta si disegna da sola, tutta in meno di due secondi. */
const DURATA_SOLUZIONE = 1600;
/** Spazio attorno ai punti: mezza area da toccare (28 px) e un filo d'aria. */
const MARGINE = 30;

const NO: Keyframe[] = [0, -6, 6, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` }));

function Vista({ round, onTry, locked, risolto }: PuzzleViewProps<RoundTratto, number[]>) {
  const [percorso, segna] = useState<number[]>([]);
  const { punti, tratti } = round;

  const finito = percorso.length === tratti.length + 1;
  const vicini = raggiungibili(round, percorso);
  const bloccato = !finito && percorso.length > 0 && vicini.length === 0;
  const fermo = locked || bloccato || finito;

  // Durante l'attesa si può chiedere un aiuto: al motore va data la risposta con lo stato di adesso.
  const prova = useRef(onTry);
  useEffect(() => {
    prova.current = onTry;
  });
  useEffect(() => {
    if (!bloccato || locked) return;
    const t = window.setTimeout(() => {
      prova.current(percorso);
      segna([]);
    }, ATTESA_BLOCCO);
    return () => window.clearTimeout(t);
  }, [bloccato, locked, percorso]);

  const tocca = (p: number, bottone: HTMLButtonElement) => {
    if (fermo) return;
    if (!vicini.includes(p)) {
      suona('tick');
      if (!menoMovimento()) bottone.animate(NO, { duration: 260 });
      return;
    }
    const nuovo = [...percorso, p];
    segna(nuovo);
    vibra(7);
    if (nuovo.length === tratti.length + 1) onTry(nuovo);
    else suona('tap', nuovo.length / (tratti.length + 1));
  };
  const torna = (daCapo: boolean) => {
    if (fermo) return;
    suona('tap');
    segna(daCapo ? [] : percorso.slice(0, -1));
  };

  // Chi ha risolto rivede la sua strada; chi ha saltato vede disegnarsi quella del gioco.
  const via = risolto && !finito ? round.via : percorso;
  const ritardo = risolto && !finito ? DURATA_SOLUZIONE / tratti.length : 0;
  const partenza = via[0];
  const arrivo = via.at(-1);

  const colonne = Math.max(...punti.map((p) => p.c));
  const righe = Math.max(...punti.map((p) => p.r));
  const passo = righe >= 4 ? 72 : colonne >= 3 || righe >= 3 ? 88 : 104;
  const larga = colonne * passo + 2 * MARGINE;
  const alta = righe * passo + 2 * MARGINE;
  const x = (p: number) => MARGINE + punti[p]!.c * passo;
  const y = (p: number) => MARGINE + punti[p]!.r * passo;

  const classe = (p: number) => {
    if (risolto) return p === partenza ? ' partenza' : p === arrivo ? ' arrivo' : '';
    if (p === arrivo) return ' penna';
    return vicini.includes(p) ? ' vicino' : '';
  };

  // I colori usati solo qui passano dalle classi (stroke-lilla, bg-magenta-400…): Tailwind mette
  // nel foglio finale solo i token che trova in una classe, e stile.css da solo non basta.
  return (
    <section className="tratto">
      <p className="tratto-consegna">Tocca i punti. Usa ogni linea una sola volta.</p>
      <div className="tratto-foglio" style={{ width: `min(${larga}px, ${(larga / alta) * 51}dvh)`, aspectRatio: `${larga} / ${alta}` }}>
        <svg viewBox={`0 0 ${larga} ${alta}`} aria-hidden>
          {tratti.map(([a, b]) => (
            <line key={`${a}-${b}`} className="tratto-matita stroke-lilla" x1={x(a)} y1={y(a)} x2={x(b)} y2={y(b)} />
          ))}
          {via.slice(1).map((b, i) => {
            const a = via[i]!;
            return (
              <line key={`${i}-${a}-${b}`} className="tratto-penna" pathLength={1} x1={x(a)} y1={y(a)} x2={x(b)} y2={y(b)}
                style={{ animationDelay: `${i * ritardo}ms` }} />
            );
          })}
        </svg>
        {punti.map((_, p) => (
          <button key={p} type="button" className={'tratto-punto' + classe(p)} disabled={locked}
            style={{ left: `${(x(p) / larga) * 100}%`, top: `${(y(p) / alta) * 100}%` }}
            aria-label={`Punto ${dove(round, p)}${!risolto && p === arrivo ? ', la penna è qui' : ''}`}
            onClick={(e) => tocca(p, e.currentTarget)}>
            <span />
          </button>
        ))}
      </div>
      {risolto ? (
        <div className="tratto-conto tratto-legenda">
          <span><i className="bg-turchese-400" />{partenza === arrivo ? 'Partenza e arrivo' : 'Partenza'}</span>
          {partenza !== arrivo && <span><i className="bg-magenta-400" />Arrivo</span>}
        </div>
      ) : (
        <p className="tratto-conto" aria-live="polite">
          {bloccato ? 'Penna bloccata: si riparte!' : `Tratti rimasti: ${tratti.length - Math.max(0, percorso.length - 1)}`}
          {percorso.length === 0 && ' · Tocca da dove parti'}
        </p>
      )}
      <div className="tratto-tasti">
        <button type="button" onClick={() => torna(false)} disabled={fermo || !percorso.length}>Annulla</button>
        <button type="button" onClick={() => torna(true)} disabled={fermo || !percorso.length}>Da capo</button>
      </div>
    </section>
  );
}

export const unSoloTratto: PuzzleGame<RoundTratto, number[]> = {
  id: 'tratto',
  mode: 'puzzle',
  title: 'Un solo tratto',
  hint: 'Ripassa tutti i tratti senza staccare la penna.',
  generate: genera,
  View: Vista,
  check: verifica,
  aiuti,
  soluzione,
  roundPerPartita: 3,
  fluido: true,
};
