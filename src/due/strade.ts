import { opera, type Op } from '../games/bersaglio/logica.ts';

export type Tessera = { n: number; testo: string; chiave: string; segno?: Op; termini?: string[] };
export type Mossa = { i: number; j: number; op: Op; esito: Tessera };
export type Enigma = { meta: number; numeri: number[] };
export const SEGNI: Op[] = ['+', '−', '×', '÷'];

export function iniziali({ numeri }: Enigma): Tessera[] {
  return numeri.map(n => ({ n, testo: String(n), chiave: String(n) }));
}

export function combina(a: Tessera, op: Op, b: Tessera): Tessera | null {
  const n = opera(a.n, op, b.n);
  if (n === null) return null;
  // La chiave confronta gli alberi, non l'ordine dei tap. A+B e B+A sono la
  // stessa strada, così come (A+B)+C e A+(B+C). Per − e ÷ l'ordine conta.
  const parti = (t: Tessera) => t.segno === op && t.termini ? t.termini : [t.chiave];
  const termini = op === '+' || op === '×' ? [...parti(a), ...parti(b)].sort() : [a.chiave, b.chiave];
  const scrivi = (t: Tessera, dx: boolean) => {
    if (!t.segno) return t.testo;
    const forte = op === '×' || op === '÷';
    const debole = t.segno === '+' || t.segno === '−';
    const parentesi = (forte && debole) || (dx && (op === '÷' || (op === '−' && debole) || (op === '+' && t.segno === '−') || (op === '×' && t.segno === '÷')));
    return parentesi ? '(' + t.testo + ')' : t.testo;
  };
  return { n, segno: op, termini, chiave: op + '[' + termini.join(',') + ']', testo: scrivi(a, false) + ' ' + op + ' ' + scrivi(b, true) };
}

export function applica(t: Tessera[], m: Mossa): Tessera[] {
  return t.map((x, i) => i === m.j ? m.esito : x).filter((_, i) => i !== m.i);
}

/** Quattro tessere, tre mosse. Cerca anche da un tavolo parziale.
 * Escludendo la prima strada si trova sempre un aiuto realmente diverso. */
export function* soluzioni(t: Tessera[], meta: number, esclusa?: string): Generator<Mossa[]> {
  for (const [i, a] of t.entries()) {
    for (const [j, b] of t.entries()) {
      if (i === j) continue;
      for (const op of SEGNI) {
        if (j < i && (op === '+' || op === '×')) continue;
        const esito = combina(a, op, b);
        if (!esito) continue;
        const m = { i, j, op, esito };
        if (t.length === 2) {
          if (esito.n === meta && esito.chiave !== esclusa) yield [m];
        } else {
          for (const seguito of soluzioni(applica(t, m), meta, esclusa)) yield [m, ...seguito];
        }
      }
    }
  }
}

export const ENIGMI: Enigma[] = [
  { meta: 22, numeri: [4, 5, 7, 9] },
  { meta: 16, numeri: [3, 4, 5, 6] },
  { meta: 25, numeri: [3, 5, 7, 9] },
  { meta: 17, numeri: [4, 5, 6, 9] },
  { meta: 30, numeri: [3, 5, 7, 8] },
  { meta: 21, numeri: [2, 4, 7, 9] },
  { meta: 32, numeri: [2, 3, 5, 8] },
  { meta: 12, numeri: [2, 7, 8, 9] },
  { meta: 29, numeri: [2, 5, 8, 9] },
  { meta: 19, numeri: [2, 3, 4, 9] },
  { meta: 36, numeri: [2, 3, 5, 9] },
  { meta: 42, numeri: [4, 5, 6, 8] },
];
