import type { ArcadeGame, ArcadeViewProps } from '@/engine/cartuccia';
import { menoMovimento } from '@/anim/orologio';
import { suona } from '@/audio/sfx';
import { altezza, facceVisibili, genera, nodo, tempo, type Lato, type Nodo, type Pila, type RoundCubi } from './logica';

/** Il riquadro del disegno: la pila 4×4 alta 4 ci sta intera. */
const LARGO = 343;
const ALTO = 300;
const BORDO = 6;
/** Lo spigolo più lungo: le pile piccole non diventano giganti. */
const SPIGOLO_MAX = 54;
const COS30 = Math.sqrt(3) / 2;

/** Dentro il motore oro-300, 400 e 500 sono lo stesso colore (src/viaggio/prove.css): qui servono tre toni diversi. */
const TONO: Record<Lato, string> = {
  sopra: 'var(--color-panna-100)',
  destra: 'var(--color-oro-400)',
  sinistra: 'var(--color-oro-600)',
};

/** Spigolo e origine perché la pila (con la sua base) riempia il riquadro e stia al centro. */
function inquadra(p: Pila) {
  const w = p.length;
  const f = p[0]?.length ?? 0;
  // La colonna in fondo è la più alta, ma ogni cima può essere il punto più in alto.
  const cima = Math.min(...p.flatMap((fila, x) => fila.map((h, y) => nodo(x, y, h)[1])));
  const spigolo = Math.min(SPIGOLO_MAX, (LARGO - 2 * BORDO) / ((w + f) * COS30), (ALTO - 2 * BORDO) / ((w + f - cima) / 2));
  const ox = LARGO / 2 - ((w - f) / 2) * spigolo * COS30;
  const oy = ALTO / 2 - ((w + f + cima) / 4) * spigolo;
  const punto = ([a, b]: Nodo) => ({ x: ox + a * spigolo * COS30, y: oy + (b * spigolo) / 2 });
  return { spigolo, punto };
}

function Disegno({ pila, svela }: { pila: Pila; svela: boolean }) {
  const { spigolo, punto } = inquadra(pila);
  const w = pila.length;
  const f = pila[0]?.length ?? 0;
  const punti = (nodi: readonly Nodo[]) =>
    nodi.map((n) => { const q = punto(n); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox={`0 0 ${LARGO} ${ALTO}`} className="block h-[min(300px,37dvh)] w-full" role="img" aria-label="Una pila di cubetti">
      {/* Il pavimento: dice dove finisce la base e quali caselle sono vuote. */}
      <polygon
        points={punti([nodo(0, 0, 0), nodo(w, 0, 0), nodo(w, f, 0), nodo(0, f, 0)])}
        fill="var(--color-notte-600)"
        stroke="var(--color-inchiostro)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {facceVisibili(pila).map((q) => (
        <polygon
          key={`${q.x}-${q.y}-${q.z}-${q.lato}`}
          points={punti(q.nodi)}
          fill={TONO[q.lato]}
          stroke="var(--color-inchiostro)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ))}
      {svela && pila.flatMap((fila, x) => fila.map((_, y) => {
        const h = altezza(pila, x, y);
        if (h === 0) return null;
        const [a, b] = nodo(x, y, h);
        const q = punto([a, b + 1]);
        return (
          <text
            key={`${x}-${y}`}
            x={q.x}
            y={q.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={spigolo * 0.62}
            fontWeight="800"
            fill="var(--color-inchiostro)"
            className="titolo tabular-nums"
          >
            {h}
          </text>
        );
      }))}
    </svg>
  );
}

/**
 * Si guarda la pila e si tocca il numero. Dopo la risposta ogni colonna mostra la sua
 * altezza sulla cima: il totale è la loro somma, ed è lì che si capisce il metodo.
 */
function Vista({ round, onAnswer, locked, given, correct }: ArcadeViewProps<RoundCubi, number>) {
  const feedback = correct !== null;
  const calmo = menoMovimento();
  const tocca = (n: number) => {
    if (locked || feedback) return;
    suona('tap');
    onAnswer(n);
  };
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="text-center">
        <h2 className="text-2xl leading-tight font-semibold">Quanti cubi ci sono?</h2>
        <p className="mt-1 h-6 text-base leading-6 text-panna-100/85" aria-live="polite">
          {feedback ? <>Somma le colonne: <b className="text-oro-400">{round.totale} cubi</b></> : 'Conta anche quelli nascosti.'}
        </p>
      </div>
      <Disegno pila={round.altezze} svela={feedback} />
      <div className="grid grid-cols-3 gap-3">
        {round.opzioni.map((n) => {
          const giusta = feedback && n === round.totale;
          const sbagliata = feedback && !correct && given === n;
          return (
            <button
              key={n}
              type="button"
              disabled={locked}
              onClick={() => tocca(n)}
              aria-label={`${n} cubi`}
              className={[
                'titolo h-16 rounded-2xl border-2 text-3xl font-semibold tabular-nums',
                giusta
                  ? `border-oro-600 bg-oro-400 text-inchiostro shadow-[0_0_26px_var(--color-oro-500)] ${calmo ? '' : 'animate-pop'}`
                  : sbagliata
                    ? 'border-pericolo-600 bg-pericolo-600 text-panna-50'
                    : 'border-panna-200 bg-panna-100 text-inchiostro shadow-[0_5px_0_var(--color-panna-200)] active:translate-y-1 active:shadow-none',
              ].join(' ')}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const quantiCubi: ArcadeGame<RoundCubi, number> = {
  id: 'cubi',
  mode: 'arcade',
  title: 'Quanti cubi?',
  hint: 'Conta tutti i cubi, anche quelli nascosti.',
  generate: genera,
  View: Vista,
  check: (r, a) => a === r.totale,
  timeFor: (r, _d, n) => tempo(r, n),
  roundPerPartita: 6,
  fluido: true,
  // Un po' più degli altri giochi: c'è da leggere il conto sulle colonne.
  reazione: (giusta) => (giusta ? 1100 : 2200),
};
