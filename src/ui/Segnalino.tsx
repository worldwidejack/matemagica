import { useEffect, useState } from 'react';
import { menoMovimento } from '@/anim/orologio';
import type { GameId } from '@/engine/cartuccia';
import type { StatoSasso } from './sentiero/pezzi';
import seg from '../../public/paese/seg/seg.json';

/**
 * Il segnalino di un livello nel paese: ogni formato di gioco ha il suo (un fiore che
 * sboccia, un cristallo che si accende, un anello che si riempie di luce). Sono sequenze
 * di fotogrammi dipinti: chiuso = il primo, aperto = il secondo, fatto = l'ultimo.
 * Il livello attuale parte dal primo e arriva all'ultimo, poi brilla.
 */
export type Famiglia = 'fiore-a' | 'fiore-b' | 'cristallo' | 'cerchio' | 'pulsante';

export const FAMIGLIA_DI: Record<GameId, Famiglia> = {
  stormo: 'fiore-b',
  'piu-grande': 'fiore-a',
  coppie: 'fiore-a',
  misto: 'fiore-a',
  catena: 'fiore-b',
  stima: 'fiore-b',
  regola: 'fiore-b',
  bersaglio: 'cristallo',
  quadrato: 'cristallo',
  divisori: 'cristallo',
  sudoku: 'cristallo',
  aree: 'cerchio',
  bilancia: 'cerchio',
  cubi: 'cristallo',
  spazio: 'cerchio',
  specchio: 'cerchio',
  tratto: 'fiore-b',
};

/** Altezza a schermo (px) e dove sta il punto di appoggio sulla strada. */
const MISURE: Record<Famiglia, { alto: number; base: 'piedi' | 'centro' }> = {
  'fiore-a': { alto: 46, base: 'piedi' },
  'fiore-b': { alto: 54, base: 'piedi' },
  cristallo: { alto: 42, base: 'piedi' },
  cerchio: { alto: 24, base: 'centro' },
  // Prova B (?sentiero=b): un pulsante solo per tutti i giochi, col numero sulla faccia.
  pulsante: { alto: 58, base: 'piedi' },
};

export function Segnalino({
  famiglia,
  stato,
  numero,
  stelle,
  onTocca,
  etichetta,
  sboccia,
}: {
  famiglia: Famiglia;
  stato: StatoSasso;
  numero: number;
  stelle: number;
  onTocca: () => void;
  etichetta: string;
  /** Il livello è appena stato completato: il segnalino anima dal primo all'ultimo fotogramma. */
  sboccia?: boolean;
}) {
  const info = seg[famiglia];
  const ultimo = info.n - 1;
  const m = MISURE[famiglia];
  const larghezza = Math.round((info.w / info.h) * m.alto);
  // Futuro = appassito; da fare (aperto o attuale) = bocciolo; completato = sbocciato.
  const fermo = stato === 'chiuso' ? 0 : stato === 'fatto' ? ultimo : 1;
  const anima = !!sboccia && stato === 'fatto' && !menoMovimento();
  const pulsante = famiglia === 'pulsante';
  const [corrente, setFrame] = useState(1);
  const frame = anima ? corrente : fermo;

  // Solo a livello completato sboccia davanti agli occhi, un fotogramma ogni 110 ms.
  useEffect(() => {
    if (!anima) return;
    const t: number[] = [];
    // Il pulsante si accende subito; i fiori sbocciano un disegno alla volta.
    for (let k = 2; k <= ultimo; k++) t.push(window.setTimeout(() => setFrame(k), pulsante ? 220 : 210 + k * 110));
    return () => t.forEach((x) => window.clearTimeout(x));
  }, [anima, ultimo, pulsante]);

  const chiuso = stato === 'chiuso';
  const luce = stato === 'attuale' || (anima && frame === ultimo);
  return (
    <button
      onClick={onTocca}
      disabled={chiuso}
      aria-label={etichetta}
      className="relative block active:translate-y-0.5"
      style={{ width: larghezza, height: m.alto, touchAction: 'manipulation' }}
    >
      {/* L'alone del livello attuale: un cerchio di luce dietro al disegno. Non un drop-shadow sul
          disegno: Safari lo taglia sul rettangolo del segnalino e diventa un riquadro giallo (Jack, 23/11). */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 rounded-full"
        style={{
          width: m.alto * 2.3,
          height: m.alto * 2.3,
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(closest-side, color-mix(in srgb, var(--color-oro-400) 62%, transparent), color-mix(in srgb, var(--color-oro-500) 24%, transparent) 48%, transparent 100%)',
          opacity: luce ? 1 : 0,
          transition: 'opacity 400ms',
        }}
      />
      <span
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}paese/seg/${famiglia}.webp)`,
          backgroundSize: `${info.n * 100}% 100%`,
          backgroundPosition: `${info.n > 1 ? (frame / (info.n - 1)) * 100 : 0}% 0`,
          backgroundRepeat: 'no-repeat',
        }}
      />
      {pulsante ? (
        <span
          className="absolute inset-x-0 text-center text-[19px] leading-none font-black"
          style={{ top: FACCIA_Y, transform: 'translateY(-50%)', color: chiuso ? 'rgb(255 255 255 / 0.55)' : 'var(--color-inchiostro)' }}
        >
          {numero}
        </span>
      ) : (
        <span
          className="absolute left-1/2 -translate-x-1/2 rounded-full bg-panna-50 px-1.5 text-[13px] leading-[18px] font-black text-inchiostro"
          style={{ top: m.base === 'centro' ? '50%' : '100%', marginTop: m.base === 'centro' ? -9 : 2, opacity: chiuso ? 0.65 : 1 }}
        >
          {numero}
        </span>
      )}
      {stato === 'fatto' && stelle > 0 && (
        <span
          className="absolute left-1/2 -translate-x-1/2 text-[11px] leading-none whitespace-nowrap text-oro-400"
          style={{ top: pulsante ? 'calc(100% + 3px)' : m.base === 'centro' ? '100%' : 'calc(100% + 22px)' }}
        >
          {'★'.repeat(stelle)}
        </span>
      )}
    </button>
  );
}

/** Dove sta il centro della faccia del pulsante, dall'alto (il ciuffo d'erba sta sotto). */
const FACCIA_Y = '44%';

export function altezzaDi(f: Famiglia): number {
  return MISURE[f].alto;
}
export function appoggioDi(f: Famiglia): 'piedi' | 'centro' {
  return MISURE[f].base;
}
export function larghezzaDi(f: Famiglia): number {
  const info = seg[f];
  return Math.round((info.w / info.h) * MISURE[f].alto);
}
