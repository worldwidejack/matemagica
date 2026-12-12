import { applica, combina, iniziali, SEGNI, type Enigma, type Tessera } from '../due/strade.ts';
import { libero, quotidiano, uguali } from '../giro/doppio.ts';
import type { Op } from '../games/bersaglio/logica.ts';
import { memoria } from '../profilo/memoria.ts';

export const CHIAVE_DOPPIO = 'matemagica-doppio-v1';
export type Passo = { i: number; j: number; op: Op };
export type Partita = {
  // Conserviamo i gesti, non il testo della formula o il risultato dichiarato.
  mosse: Passo[];
  vie: Passo[][];
  bis: boolean;
  // Durante il passaggio la prima formula resta coperta anche dopo un riavvio.
  coppia?: 'ospite' | 'stessa' | 'diversa';
  aiuto: boolean;
  errori: number;
  indice?: number;
  segno?: Op;
};
export const vuota = (): Partita => ({ mosse: [], vie: [], bis: false, aiuto: false, errori: 0 });
type Libro = { giorni: Record<string, Partita>; fatti: number; livello: number; libera: Partita };
type Lettura = { tessere: Tessera[]; conto?: string };

function intero(n: number, max = 1_000_000) {
  return Number.isSafeInteger(n) && n >= 0 && n <= max;
}
function leggi(): Libro {
  const vuoto = { giorni: {}, fatti: 0, livello: 0, libera: vuota() };
  try {
    const l: Libro = JSON.parse(memoria.getItem(CHIAVE_DOPPIO) ?? 'null');
    if (
      !l ||
      !intero(l.fatti) ||
      !intero(l.livello, 5) ||
      !l.giorni ||
      typeof l.giorni !== 'object' ||
      Array.isArray(l.giorni)
    )
      return vuoto;
    return l;
  } catch {
    return vuoto;
  }
}

export function riproduci(g: Enigma, passi: Passo[]): Lettura {
  let tessere = iniziali(g);
  let conto: string | undefined;
  if (!Array.isArray(passi) || passi.length >= tessere.length) throw Error('Numero di passi');
  for (const { i, j, op } of passi) {
    const a = tessere[i],
      b = tessere[j];
    if (!a || !b || !intero(i) || !intero(j) || i === j || !SEGNI.includes(op)) throw Error('Passo non valido');
    const esito = combina(a, op, b);
    if (!esito) throw Error('Operazione non valida');
    conto = a.n + ' ' + op + ' ' + b.n + ' = ' + esito.n;
    tessere = applica(tessere, { i, j, op, esito });
  }
  return { tessere, conto };
}

export function verifica(g: Enigma, p?: Partita): Partita {
  if (!p) return vuota();
  try {
    if (
      !Array.isArray(p.vie) ||
      p.vie.length > 2 ||
      !intero(p.errori) ||
      typeof p.aiuto !== 'boolean' ||
      typeof p.bis !== 'boolean'
    )
      return vuota();
    const soluzioni: Tessera[] = [];
    for (const passi of p.vie) {
      const t = riproduci(g, passi).tessere;
      if (t.length !== 1 || t[0]?.n !== g.meta || soluzioni.some((v) => uguali(v, t[0]!))) return vuota();
      soluzioni.push(t[0]);
    }
    const t = riproduci(g, p.mosse).tessere;
    if (
      t.length < 2 ||
      (p.bis && p.vie.length !== 1) ||
      (p.indice !== undefined && !intero(p.indice, t.length - 1)) ||
      (p.segno !== undefined && (!SEGNI.includes(p.segno) || p.indice === undefined))
    )
      return vuota();
    if (
      p.coppia !== undefined &&
      !(
        (p.coppia === 'ospite' && p.bis) ||
        (p.coppia === 'stessa' && p.vie.length === 1 && !p.bis) ||
        (p.coppia === 'diversa' && p.vie.length === 2)
      )
    )
      return { ...p, coppia: undefined };
    return p;
  } catch {
    return vuota();
  }
}

export function carica(data?: string) {
  const l = leggi();
  const g = data ? quotidiano(data) : libero(l.fatti, l.livello);
  return { g, data, numero: l.fatti + 1, partita: verifica(g, data ? l.giorni[data] : l.libera) };
}

/** Rifiuta una mossa arretrata anche se il browser non ha ancora
 * consegnato l'evento storage alla scheda rimasta in sospeso. */
export function salva(data: string | undefined, p: Partita, numero: number, viePrecedenti = p.vie.length) {
  const l = leggi();
  if (!data && numero !== l.fatti + 1) return false;
  const ultima = data ? l.giorni[data] : l.libera;
  if ((ultima?.vie?.length ?? 0) > viePrecedenti) {
    const g = data ? quotidiano(data) : libero(l.fatti, l.livello);
    if (verifica(g, ultima).vie.length > viePrecedenti) return false;
  }
  if (data) l.giorni[data] = p;
  else l.libera = p;
  memoria.setItem(CHIAVE_DOPPIO, JSON.stringify(l));
  return true;
}
export function prossima(numero: number) {
  const l = leggi();
  const p = verifica(libero(l.fatti, l.livello), l.libera);
  if (numero === l.fatti + 1 && p.vie.length) {
    const passo = p.aiuto || p.errori >= 3 ? -1 : p.vie.length === 2 || !p.errori ? 1 : 0;
    l.livello = Math.max(0, Math.min(5, l.livello + passo));
    l.fatti++;
    l.libera = vuota();
    memoria.setItem(CHIAVE_DOPPIO, JSON.stringify(l));
  }
  return carica();
}
export function riepilogo() {
  const l = leggi();
  const giornate = Object.entries(l.giorni).flatMap(([data, partita]) => {
    try {
      const p = verifica(quotidiano(data), partita);
      return p.vie.length ? [p] : [];
    } catch {
      return [];
    }
  });
  return {
    giorni: giornate.length,
    bis: giornate.filter((p) => p.vie.length === 2).length,
    libere: l.fatti + Number(!!verifica(libero(l.fatti, l.livello), l.libera).vie.length),
  };
}
