import { useState, type CSSProperties } from 'react';
import { menoMovimento } from '@/anim/orologio';
import type { ArcadeGame, ArcadeViewProps } from '@/engine/cartuccia';
import { ANELLO, colpiBuoni, genera, giusta, spaccoMostrato, tempo, type RoundDivisori, type Spacco } from './logica';
import './stile.css';

/**
 * «I due divisori»: il cristallo (il numero) in alto, sotto i numeri da 2 a 19 in griglia.
 * Un tocco è la risposta. Se il numero divide il cristallo, si spacca nei due pezzi
 * (7 e 13); se no regge e trema. Il pulsante non dice mai l'altro pezzo: il conto lo fa la testa.
 */

const LATO = 220;
const C = LATO / 2;
const R_CRISTALLO = 70;

/** Angoli dall'alto in senso orario, come un orologio. */
const punto = (g: number, r: number) => ({ x: C + r * Math.sin((g * Math.PI) / 180), y: C - r * Math.cos((g * Math.PI) / 180) });

const ESAGONO = Array.from({ length: 6 }, (_, i) => punto(30 + i * 60, R_CRISTALLO));
const FACCE = ['var(--color-panna-50)', 'var(--color-panna-100)', 'var(--color-panna-200)', 'var(--color-pesca)', 'var(--color-panna-200)', 'var(--color-panna-100)'];

/** La crepa a zigzag verticale, attraverso il centro: le metà volano ai lati. */
const CREPA = [-1, -0.6, -0.25, 0.1, 0.45, 0.8, 1].map((t, i) => {
  const lato = i % 2 === 0 ? 0 : i % 4 === 1 ? 7 : -7;
  return `${C + lato},${C - t * (R_CRISTALLO + 4)}`;
});

function Cristallo({ n }: { n: number }) {
  const cifre = String(n).length;
  return (
    <g>
      {ESAGONO.map((p, i) => {
        const q = ESAGONO[(i + 1) % 6]!;
        return <polygon key={i} points={`${C},${C} ${p.x},${p.y} ${q.x},${q.y}`} fill={FACCE[i]} />;
      })}
      <polygon points={ESAGONO.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="var(--color-oro-600)" strokeWidth={3} strokeLinejoin="round" />
      <text x={C} y={C} textAnchor="middle" dominantBaseline="central" className="titolo" fontSize={cifre >= 4 ? 40 : 50} fill="var(--color-inchiostro)">
        {n}
      </text>
    </g>
  );
}

function Vista({ round, onAnswer, locked, given, correct }: ArcadeViewProps<RoundDivisori, Spacco>) {
  const { n } = round;
  const [meno] = useState(menoMovimento);

  const feedback = correct !== null;
  const buoni = new Set(colpiBuoni(n));
  const spaccato = feedback && correct === true && given !== null;
  const rotto = feedback && !spaccato;
  const [p0, q0] = spaccoMostrato(n);

  const meta = (verso: 1 | -1): CSSProperties =>
    ({ '--dx': `${verso * 26}px`, '--dy': '0px', '--rot': `${verso * 6}deg` }) as CSSProperties;

  let riga = 'Tocca un numero che lo divide.';
  if (spaccato && given) {
    const altri = [...buoni].filter((x) => x !== given.a && x !== given.b);
    riga = `${n} = ${given.a} × ${given.b}` + (altri.length ? ` · anche col ${altri.slice(0, 3).join(', ')}` : '');
  } else if (rotto) {
    riga = `${given === null ? 'Tempo!' : 'Regge!'} ${n} = ${p0} × ${q0}`;
  }

  return (
    <div className="flex w-full flex-col items-center gap-2 select-none">
      <p className="titolo text-center text-lg text-panna-100">Con quale numero si spacca?</p>
      <svg viewBox={`0 0 ${LATO} ${LATO}`} className="aspect-square w-full max-w-[200px]" role="img" aria-label={`Il cristallo ${n}`}>
        <defs>
          <clipPath id="divisori-destra">
            <rect x={C} y={-40} width={LATO} height={LATO + 80} />
          </clipPath>
          <clipPath id="divisori-sinistra">
            <rect x={C - LATO} y={-40} width={LATO} height={LATO + 80} />
          </clipPath>
        </defs>

        {/* Il cristallo: intero, oppure le due metà che si separano */}
        {spaccato && !meno ? <circle cx={C} cy={C} r={R_CRISTALLO + 10} fill="var(--color-oro-300)" className="divisori-lampo" /> : null}
        {spaccato && given ? (
          <>
            <g clipPath="url(#divisori-destra)">
              <g className={meno ? 'divisori-meta divisori-ferma' : 'divisori-meta'} style={meta(1)}>
                <Cristallo n={n} />
              </g>
            </g>
            <g clipPath="url(#divisori-sinistra)">
              <g className={meno ? 'divisori-meta divisori-ferma' : 'divisori-meta'} style={meta(-1)}>
                <Cristallo n={n} />
              </g>
            </g>
            <polyline points={CREPA.join(' ')} fill="none" stroke="var(--color-oro-600)" strokeWidth={3} pathLength={1} className="divisori-crepa divisori-sparisci" />
            {[given.a, given.b].map((v, i) => {
              const verso = i === 0 ? 1 : -1;
              return (
                <g key={i} className="divisori-etichetta" style={{ animationDelay: '0.25s' }}>
                  <circle cx={C + verso * 62} cy={C} r={28} fill="var(--color-oro-400)" stroke="var(--color-oro-600)" strokeWidth={3} />
                  <text x={C + verso * 62} y={C} textAnchor="middle" dominantBaseline="central" className="titolo" fontSize={String(v).length > 2 ? 20 : 26} fill="var(--color-inchiostro)">
                    {v}
                  </text>
                </g>
              );
            })}
          </>
        ) : (
          <g className={rotto && !meno ? 'divisori-regge' : ''}>
            <Cristallo n={n} />
            {rotto ? (
              <>
                <polyline
                  points={CREPA.slice(0, 3).join(' ')}
                  fill="none"
                  stroke="var(--color-pericolo-400)"
                  strokeWidth={3}
                  pathLength={1}
                  className="divisori-crepa-corta"
                />
                {!meno && given !== null ? (
                  <polygon
                    points={[punto(-8, R_CRISTALLO - 4), punto(8, R_CRISTALLO - 4), punto(0, R_CRISTALLO + 6)].map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="var(--color-panna-200)"
                    className="divisori-scheggia"
                    style={{ '--sx': '0px', '--sy': '-60px' } as CSSProperties}
                  />
                ) : null}
              </>
            ) : null}
          </g>
        )}

      </svg>
      <p className={`min-h-[3rem] px-2 text-center text-base ${rotto ? 'text-pericolo-400' : spaccato ? 'text-oro-400' : 'text-panna-200'}`}>{riga}</p>

      {/* I candidati: 6 colonne × 3 righe. */}
      <div className="grid w-full max-w-[360px] grid-cols-6 gap-2">
        {ANELLO.map((a) => {
          const scelto = given?.a === a;
          const brilla = feedback && (spaccato ? scelto : buoni.has(a));
          return (
            <button
              key={a}
              type="button"
              disabled={locked || feedback}
              onClick={() => onAnswer({ a, b: n / a })}
              className={[
                'titolo h-12 min-w-11 touch-manipulation rounded-xl border-2 text-xl tabular-nums',
                brilla
                  ? 'border-oro-600 bg-oro-400 text-inchiostro'
                  : scelto
                    ? 'border-pericolo-400 bg-pericolo-600/40 text-panna-50'
                    : 'border-notte-600 bg-notte-800 text-panna-100 active:bg-notte-700',
              ].join(' ')}
            >
              {a}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const dueDivisori: ArcadeGame<RoundDivisori, Spacco> = {
  id: 'divisori',
  mode: 'arcade',
  title: 'I due divisori',
  hint: 'Tocca un numero che lo divide.',
  generate: genera,
  View: Vista,
  check: giusta,
  timeFor: (r, d, n) => tempo(d, r, n),
  roundPerPartita: 6,
  fluido: true,
  reazione: (ok) => (ok ? 950 : 1700),
};
