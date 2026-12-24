import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { menoMovimento } from '@/anim/orologio';
import { suona, vibra } from '@/audio/sfx';
import type { PuzzleGame, PuzzleViewProps } from '@/engine/cartuccia';
import { aiuti, genera, giusta, MISURA_H, MISURA_W, misuraMostrata, passo, soluzione, testo, type Misura, type Punto, type RoundAree } from './logica';
import './stile.css';

/**
 * «Quanto è grande?»: il rettangolo elastico.
 *
 * Sopra, la figura sulla carta a quadretti. Sotto, sulla stessa carta, un rettangolo d'oro
 * ancorato all'angolo in basso a sinistra: si tira la maniglia del suo angolo, oppure si
 * tocca un quadretto e l'angolo salta lì (di quadretto, o di mezzo da d = 5). «Fatto»
 * conferma. Il rettangolo dice solo le sue misure (3 × 4 = 12), mai quella della figura.
 */

const U = 26;
const PAD = 14;
const COLONNE = MISURA_W;
const LARGO = PAD * 2 + COLONNE * U; // 340
const RIGHE_FIGURA = 6;
const Y_FIGURA = PAD;
const Y_MISURA = PAD + (RIGHE_FIGURA + 1) * U; // 196
const Y_BASE = Y_MISURA + MISURA_H * U; // 300
const ALTO = Y_BASE + PAD; // 314
/** Raggio entro cui si afferra la maniglia. */
const PRESA_MANIGLIA = 28;
/** Oltre questo spostamento il tocco è un trascinamento. */
const SOGLIA = 8;

type Presa = { pid: number; x0: number; y0: number; dx: number; dy: number; mosso: boolean };

const fmt = (x: number) => testo(x);

/** Il rettangolo di partenza: mai già grande quanto la figura, se no basta «Fatto». */
const partenza = (area: number): Misura => (Math.abs(area - 4) < 1e-9 ? { w: 1, h: 1 } : { w: 2, h: 2 });

function Vista({ round, onTry, locked, sbagli, risolto }: PuzzleViewProps<RoundAree, Misura>) {
  const s = passo(round.mezzi);
  const [mis, setMis] = useState<Misura>(() => partenza(round.area));
  const [tenuto, setTenuto] = useState(false);
  /** Gli errori già visti quando il rettangolo è cambiato l'ultima volta. */
  const [cambiatoA, setCambiatoA] = useState(0);
  const [mandata, setMandata] = useState<Misura | null>(null);
  const [meno] = useState(menoMovimento);
  const presa = useRef<Presa | null>(null);

  const bloccato = locked || risolto;
  const vinta = risolto && mandata !== null && giusta(round, mandata);
  const errore = !risolto && sbagli > cambiatoA;

  // ── Geometria ──
  const ox = Math.floor((COLONNE - round.W) / 2);
  const oy = Math.floor((RIGHE_FIGURA - round.H) / 2);
  const X = (x: number) => PAD + (ox + x) * U;
  const Y = (y: number) => Y_FIGURA + (oy + round.H - y) * U;
  const tratto = (p: readonly Punto[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x)},${Y(y)}`).join(' ') + ' Z';

  function svgDa(e: PointerEvent<SVGSVGElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    const k = LARGO / Math.max(1, b.width);
    return { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k };
  }

  const angolo = (m: Misura) => ({ x: PAD + m.w * U, y: Y_BASE - m.h * U });

  /** `arrotonda`: al nodo più vicino mentre si tira, per eccesso quando si tocca un quadretto. */
  function porta(x: number, y: number, arrotonda: (n: number) => number) {
    const w = Math.min(MISURA_W, Math.max(s, arrotonda((x - PAD) / U / s) * s));
    const h = Math.min(MISURA_H, Math.max(s, arrotonda((Y_BASE - y) / U / s) * s));
    if (w === mis.w && h === mis.h) return;
    setMis({ w, h });
    setCambiatoA(sbagli);
    suona('tap', 0.2);
  }

  function giu(e: PointerEvent<SVGSVGElement>) {
    if (bloccato) return;
    const { x, y } = svgDa(e);
    if (y < Y_MISURA - U / 2) return;
    const a = angolo(mis);
    const sullaManiglia = Math.hypot(x - a.x, y - a.y) <= PRESA_MANIGLIA;
    e.currentTarget.setPointerCapture(e.pointerId);
    presa.current = { pid: e.pointerId, x0: x, y0: y, dx: sullaManiglia ? a.x - x : 0, dy: sullaManiglia ? a.y - y : 0, mosso: false };
    setTenuto(true);
  }

  function muovi(e: PointerEvent<SVGSVGElement>) {
    const p = presa.current;
    if (!p || p.pid !== e.pointerId || bloccato) return;
    const { x, y } = svgDa(e);
    if (!p.mosso && Math.hypot(x - p.x0, y - p.y0) <= SOGLIA) return;
    p.mosso = true;
    porta(x + p.dx, y + p.dy, Math.round);
  }

  function lascia(e: PointerEvent<SVGSVGElement>) {
    const p = presa.current;
    if (!p || p.pid !== e.pointerId) return;
    presa.current = null;
    setTenuto(false);
    if (p.mosso || bloccato || e.type === 'pointercancel') return;
    // Tocco: l'angolo salta al quadretto toccato. Sul pallino della maniglia non cambia nulla.
    const a = angolo(mis);
    if (Math.hypot(p.x0 - a.x, p.y0 - a.y) > SOGLIA) porta(p.x0, p.y0, Math.ceil);
  }

  function fatto() {
    if (bloccato) return;
    if (mandata && mandata.w === mis.w && mandata.h === mis.h) {
      // Già bocciata: si rivede l'errore, ma non è un secondo sbaglio.
      setCambiatoA(sbagli - 1);
      vibra(60);
      return;
    }
    setMandata(mis);
    // Un nuovo errore si mostra anche se le misure non sono cambiate.
    setCambiatoA(sbagli);
    vibra(20);
    suona('tap');
    onTry(mis);
  }

  // ── Disegno ──
  const area = mis.w * mis.h;
  const mostrata = risolto && !vinta ? misuraMostrata(round) : mis;
  const a = angolo(mostrata);

  const formula = `${fmt(mis.w)} × ${fmt(mis.h)} = ${fmt(area)}`;
  let riga = formula;
  if (risolto) riga = vinta ? `Sì! ${fmt(round.area)} quadretti, come ${fmt(mis.w)} × ${fmt(mis.h)}` : `Erano ${fmt(round.area)} quadretti`;
  else if (errore) riga = `${formula}: non è grande uguale`;

  const righeGriglia: ReactNode[] = [];
  for (let c = 0; c <= COLONNE; c++) {
    const x = PAD + c * U;
    righeGriglia.push(<line key={`v${c}`} x1={x} y1={Y_FIGURA} x2={x} y2={Y_FIGURA + RIGHE_FIGURA * U} />);
    righeGriglia.push(<line key={`w${c}`} x1={x} y1={Y_MISURA} x2={x} y2={Y_BASE} />);
  }
  for (let r = 0; r <= RIGHE_FIGURA; r++) righeGriglia.push(<line key={`h${r}`} x1={PAD} y1={Y_FIGURA + r * U} x2={LARGO - PAD} y2={Y_FIGURA + r * U} />);
  for (let r = 0; r <= MISURA_H; r++) righeGriglia.push(<line key={`k${r}`} x1={PAD} y1={Y_MISURA + r * U} x2={LARGO - PAD} y2={Y_MISURA + r * U} />);

  const figura = tratto(round.contorno) + (round.buco ? ' ' + tratto(round.buco) : '');
  const vertici = [...round.contorno, ...(round.buco ?? [])];

  return (
    <div className="flex w-full flex-col items-center gap-2 select-none">
      <p className="titolo text-center text-lg text-panna-100">{round.mezzi ? 'Grande uguale: anche mezzi quadretti' : 'Fai un rettangolo grande uguale'}</p>
      <svg
        viewBox={`0 0 ${LARGO} ${ALTO}`}
        className="w-full max-w-[340px] touch-none rounded-2xl"
        style={{ touchAction: 'none', aspectRatio: `${LARGO} / ${ALTO}`, background: 'var(--color-panna-50)' }}
        onPointerDown={giu}
        onPointerMove={muovi}
        onPointerUp={lascia}
        onPointerCancel={lascia}
        role="img"
        aria-label="Una figura sulla carta a quadretti e, sotto, un rettangolo da allargare fino a quando è grande uguale"
      >
        <g stroke="var(--color-azzurro)" strokeWidth={1}>
          {righeGriglia}
        </g>
        <line x1={PAD} y1={Y_MISURA - U / 2} x2={LARGO - PAD} y2={Y_MISURA - U / 2} stroke="var(--color-lilla)" strokeWidth={1.5} strokeDasharray="4 6" />

        {/* La figura */}
        <path d={figura} fill="var(--color-turchese-300)" fillRule="evenodd" stroke="var(--color-inchiostro)" strokeWidth={2.5} strokeLinejoin="round" />
        {vertici.map(([x, y], i) => (
          <circle key={i} cx={X(x)} cy={Y(y)} r={3} fill="var(--color-inchiostro)" />
        ))}

        {/* Risolto: il rettangolo che la contiene e i pezzi che avanzano */}
        {risolto && (
          <g className={meno ? undefined : 'aree-svela'}>
            <rect x={X(0)} y={Y(round.H)} width={round.W * U} height={round.H * U} fill="none" stroke="var(--color-oro-600)" strokeWidth={2} strokeDasharray="6 5" />
            {round.togli.map((p, i) => {
              const cx = p.poligono.reduce((t, q) => t + q[0], 0) / p.poligono.length;
              const cy = p.poligono.reduce((t, q) => t + q[1], 0) / p.poligono.length;
              return (
                <g key={i}>
                  <path d={tratto(p.poligono)} fill="var(--color-pericolo-400)" fillOpacity={0.35} stroke="var(--color-pericolo-600)" strokeWidth={1.5} strokeLinejoin="round" />
                  <text x={X(cx)} y={Y(cy)} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={800} fill="var(--color-inchiostro)">
                    {fmt(p.area)}
                  </text>
                </g>
              );
            })}
            <text x={X(round.W / 2)} y={Y(round.H / 2)} textAnchor="middle" dominantBaseline="central" className="titolo" fontSize={22} fill="var(--color-inchiostro)" stroke="var(--color-panna-50)" strokeWidth={4} paintOrder="stroke">
              {fmt(round.area)}
            </text>
          </g>
        )}

        {/* Il rettangolo-misura */}
        <g>
          <rect
            x={PAD}
            y={a.y}
            width={mostrata.w * U}
            height={mostrata.h * U}
            rx={3}
            fill={vinta ? 'var(--color-turchese-400)' : 'var(--color-oro-400)'}
            fillOpacity={risolto && !vinta ? 0.35 : 0.78}
            stroke={vinta ? 'var(--color-verde-scuro)' : 'var(--color-oro-600)'}
            strokeWidth={2.5}
            strokeDasharray={risolto && !vinta ? '6 5' : undefined}
          />
          {!risolto && (
            <g className={tenuto ? 'aree-maniglia-presa' : undefined}>
              <circle cx={a.x} cy={a.y} r={13} fill="var(--color-panna-50)" stroke="var(--color-oro-600)" strokeWidth={3} />
              <circle cx={a.x} cy={a.y} r={4} fill="var(--color-oro-600)" />
            </g>
          )}
        </g>
      </svg>
      <p className={`min-h-7 text-center text-lg font-bold tabular-nums ${errore ? 'text-pericolo-400' : 'text-panna-100'}`} aria-live="polite">
        {riga}
      </p>
      <button
        type="button"
        onClick={fatto}
        disabled={bloccato}
        className="titolo min-h-12 w-full max-w-[340px] rounded-full border-2 border-oro-600/50 bg-oro-400 py-2 text-xl font-semibold text-inchiostro shadow-[0_5px_0_var(--color-oro-600)] active:translate-y-1 active:shadow-[0_1px_0_var(--color-oro-600)] disabled:opacity-40"
      >
        Fatto
      </button>
    </div>
  );
}

export const quantoGrande: PuzzleGame<RoundAree, Misura> = {
  id: 'aree',
  mode: 'puzzle',
  title: 'Quanto è grande?',
  hint: 'Fai un rettangolo grande quanto la figura, poi tocca Fatto.',
  generate: genera,
  View: Vista,
  check: giusta,
  aiuti,
  soluzione,
  roundPerPartita: 4,
  fluido: true,
};
