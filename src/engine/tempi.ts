import type { RoundCatena } from '../games/catena/logica.ts';
import type { RoundCubi } from '../games/cubi/logica.ts';
import type { RoundDivisori } from '../games/divisori/logica.ts';
import type { RoundPiuGrande } from '../games/piu-grande/logica.ts';
import type { RoundSpazio } from '../games/spazio/logica.ts';
import type { Famiglia, RoundStima } from '../games/stima/logica.ts';

// Millisecondi. Il margine di apprendimento cala solo fra partite, mai a metà
// livello. Il tempo per leggere e calcolare resta legato al quesito effettivo.
function margine(precedenti: number, primo: number, secondo: number, terzo: number) {
  return [primo, secondo, terzo][precedenti] ?? 0;
}

export function tempoSpazio(r: RoundSpazio, d: number, precedenti = 0): number {
  const obliqua = r.figure.some((f) => f.famiglia !== 'rettangolo' && f.famiglia !== 'ortogonale');
  return Math.round(6000 + 350 * d) + (obliqua ? 1000 : 0) + margine(precedenti, 4500, 2500, 1000);
}

export function tempoConfronto(d: number, r?: RoundPiuGrande, precedenti = 0): number {
  const extra = r?.famiglia === 'divisione' ? 1500
    : r && (r.a.numeri.length > 2 || r.b.numeri.length > 2) ? 1000 : 0;
  return Math.round(6000 + 300 * d) + extra + margine(precedenti, 3000, 1600, 600);
}

export function tempoCubi(r: RoundCubi, precedenti = 0): number {
  const nascosti = r.totale - r.visibili;
  const conteggio = 7000 + 350 * r.totale + Math.min(2000, 250 * nascosti);
  return Math.min(19000, conteggio + margine(precedenti, 4500, 2500, 1000));
}

const lettura: Record<Famiglia, number> = {
  calcolo: 0, resto: 3000, 'miglia-km': 1500, 'km-miglia': 1500, 'c-f': 2200, 'f-c': 2200,
};

export function tempoStima(d: number, r?: RoundStima, precedenti = 0): number {
  return Math.round(5200 + 150 * d) + (r ? lettura[r.famiglia] : 0) + margine(precedenti, 3300, 1800, 800);
}

export function tempoDivisori(d: number, r?: RoundDivisori, precedenti = 0): number {
  const ricerca = r && ['oltre', 'nascosto', 'falso-primo'].includes(r.famiglia) ? 750 : 0;
  return Math.round(6000 + 600 * d) + (r && r.n > 500 ? 1500 : 0) + ricerca
    + margine(precedenti, 4000, 2200, 1000);
}

// Il ritmo di lettura non accelera quando compaiono prodotti e divisioni.
export function passoCatena(passi: RoundCatena['passi'], precedenti = 0): number {
  const complessa = passi.some(({ op }) => op === '÷' || op === '×');
  return 1200 + (complessa ? 150 : 0) + margine(precedenti, 450, 250, 100);
}

export function tempoCatena(r: RoundCatena, _d: number, precedenti = 0): number {
  return 5500 + 250 * (r.passi.length - 3) + margine(precedenti, 2500, 1300, 500);
}

// In Misto serve un momento per riconoscere ogni nuova consegna.
export const CAMBIO_GIOCO = 1200;
