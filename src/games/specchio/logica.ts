import type { Rng } from '../../engine/caso.ts';
import { intero, scegli } from '../../engine/caso.ts';

/**
 * «Lo specchio» — una figura di caselle accese da una parte, l'immagine riflessa
 * da accendere dall'altra. Le caselle si contano per righe: indice = riga × colonne + colonna.
 *
 * Regola di papà: copiare la figura spostandola, o ribaltarla sempre allo stesso modo,
 * non deve mai bastare. Il generatore scarta le figure troppo simmetriche.
 */

export type Asse = 'verticale' | 'orizzontale' | 'diagonale' | 'centro';
export type RoundSpecchio = {
  asse: Asse;
  righe: number;
  colonne: number;
  /** Le caselle accese in partenza, in ordine crescente. */
  figura: number[];
  /** Le caselle che il giocatore può toccare. */
  zona: number[];
  /** Le immagini riflesse, in ordine crescente. */
  soluzione: number[];
};

type Griglia = Pick<RoundSpecchio, 'asse' | 'righe' | 'colonne'>;
type Cella = { r: number; c: number };

const cella = (i: number, colonne: number): Cella => ({ r: Math.floor(i / colonne), c: i % colonne });
const crescente = (a: number, b: number) => a - b;

/** Dove finisce la casella `i` oltre lo specchio (o dopo il mezzo giro). */
export function riflessa(g: Griglia, i: number): number {
  const { r, c } = cella(i, g.colonne);
  switch (g.asse) {
    case 'verticale':
      return r * g.colonne + (g.colonne - 1 - c);
    case 'orizzontale':
      return (g.righe - 1 - r) * g.colonne + c;
    case 'diagonale':
      return c * g.colonne + r;
    case 'centro':
      return g.righe * g.colonne - 1 - i;
  }
}

/** Quanto è lontana una casella dallo specchio (o dal punto): serve solo a confrontare. */
function distanza(g: Griglia, i: number): number {
  const { r, c } = cella(i, g.colonne);
  const y = Math.abs(2 * r - g.righe + 1);
  const x = Math.abs(2 * c - g.colonne + 1);
  switch (g.asse) {
    case 'verticale':
      return x;
    case 'orizzontale':
      return y;
    case 'diagonale':
      return Math.abs(r - c);
    case 'centro':
      return x * x + y * y;
  }
}

/** Le caselle dalla parte della figura. Col punto la figura sta sopra oppure a sinistra. */
function zonaFigura(g: Griglia, sopra: boolean): number[] {
  const tutte = Array.from({ length: g.righe * g.colonne }, (_, i) => i);
  return tutte.filter((i) => {
    const { r, c } = cella(i, g.colonne);
    const y = 2 * r - g.righe + 1;
    const x = 2 * c - g.colonne + 1;
    switch (g.asse) {
      case 'verticale':
        return x < 0;
      case 'orizzontale':
        return y < 0;
      case 'diagonale':
        return r > c;
      case 'centro':
        return sopra ? y < 0 || (y === 0 && x < 0) : x < 0 || (x === 0 && y < 0);
    }
  });
}

/** La forma senza la posizione: due figure uguali a meno di uno spostamento danno la stessa stringa. */
function forma(celle: Cella[]): string {
  const r0 = Math.min(...celle.map((p) => p.r));
  const c0 = Math.min(...celle.map((p) => p.c));
  return celle
    .map((p) => `${p.r - r0},${p.c - c0}`)
    .sort()
    .join(' ');
}

/** Copiare la figura, o usare il ribaltamento sbagliato, darebbe la forma giusta? */
function siCopia(g: Griglia, figura: number[], soluzione: number[]): boolean {
  const f = figura.map((i) => cella(i, g.colonne));
  const giusta = forma(soluzione.map((i) => cella(i, g.colonne)));
  if (forma(f) === giusta) return true;
  if (g.asse === 'verticale' || g.asse === 'orizzontale') return false;
  return forma(f.map((p) => ({ r: p.r, c: -p.c }))) === giusta || forma(f.map((p) => ({ r: -p.r, c: p.c }))) === giusta;
}

/** Una figura che cresce casella dopo casella: quasi sempre di lato, a volte d'angolo. */
function cresci(g: Griglia, zona: number[], quante: number, rng: Rng): number[] {
  const figura = [scegli(rng, zona)];
  while (figura.length < quante) {
    const ammessi = rng() < 0.8 ? 1 : 2;
    const vicine = zona.filter((i) => {
      if (figura.includes(i)) return false;
      const a = cella(i, g.colonne);
      return figura.some((j) => {
        const b = cella(j, g.colonne);
        const dr = Math.abs(a.r - b.r);
        const dc = Math.abs(a.c - b.c);
        return dr <= 1 && dc <= 1 && dr + dc <= ammessi;
      });
    });
    if (vicine.length > 0) figura.push(scegli(rng, vicine));
  }
  return figura.sort(crescente);
}

function impianto(d: number, rng: Rng): { griglia: Griglia; quante: number } {
  if (d < 2) return { griglia: { asse: 'verticale', righe: 4, colonne: 6 }, quante: 3 };
  if (d < 5) {
    const lato = d < 3 ? intero(rng, 4, 5) : intero(rng, 5, 6);
    const quante = intero(rng, 4, d < 3 ? 5 : 6);
    return rng() < 0.5
      ? { griglia: { asse: 'verticale', righe: lato, colonne: 6 }, quante }
      : { griglia: { asse: 'orizzontale', righe: 6, colonne: lato }, quante };
  }
  if (d < 8) {
    const quante = intero(rng, 4, d < 6 ? 5 : 6);
    const x = rng();
    if (x >= 0.85) return { griglia: { asse: x < 0.925 ? 'verticale' : 'orizzontale', righe: 6, colonne: 6 }, quante };
    const lato = d < 6 ? 5 : intero(rng, 5, 6);
    return { griglia: { asse: x < 0.45 ? 'diagonale' : 'centro', righe: lato, colonne: lato }, quante };
  }
  return {
    griglia: { asse: rng() < 0.5 ? 'diagonale' : 'centro', righe: 6, colonne: 6 },
    quante: d < 9 ? intero(rng, 6, 8) : intero(rng, 7, 9),
  };
}

function componi(g: Griglia, figura: number[], zona: number[]): RoundSpecchio {
  const oltre = (lista: number[]) => lista.map((i) => riflessa(g, i)).sort(crescente);
  return { ...g, figura, zona: oltre(zona), soluzione: oltre(figura) };
}

export function genera(d: number, rng: Rng): RoundSpecchio {
  const { griglia, quante } = impianto(d, rng);
  const zona = zonaFigura(griglia, rng() < 0.5);
  for (let t = 0; t < 400; t++) {
    const round = componi(griglia, cresci(griglia, zona, quante, rng), zona);
    if (!siCopia(griglia, round.figura, round.soluzione)) return round;
  }
  // Riserva: una elle di tre caselle, che allo specchio cambia verso.
  const facile: Griglia = { asse: 'verticale', righe: 4, colonne: 6 };
  return componi(facile, [7, 13, 14], zonaFigura(facile, true));
}

/** Stesso insieme della soluzione, in qualunque ordine. */
export function verifica(r: RoundSpecchio, caselle: number[]): boolean {
  const date = new Set(caselle);
  return date.size === caselle.length && date.size === r.soluzione.length && r.soluzione.every((i) => date.has(i));
}

export function posto(r: Griglia, i: number): string {
  const p = cella(i, r.colonne);
  return `riga ${p.r + 1}, colonna ${p.c + 1}`;
}

/** La casella della figura da cui conviene partire: la più vicina allo specchio. */
function partenza(r: RoundSpecchio): number {
  return r.figura.reduce((m, i) => (distanza(r, i) < distanza(r, m) ? i : m));
}

export function consegna(asse: Asse): string {
  return asse === 'centro' ? 'Fai fare mezzo giro alla figura attorno al punto' : 'Accendi le caselle riflesse nello specchio';
}

export function aiuti(r: RoundSpecchio): string[] {
  const da = partenza(r);
  const regola: Record<Asse, string> = {
    verticale: 'Ogni casella resta sulla sua riga, alla stessa distanza dallo specchio, dall’altra parte.',
    orizzontale: 'Ogni casella resta sulla sua colonna, alla stessa distanza dallo specchio, dall’altra parte.',
    diagonale: 'Ogni casella sta alla stessa distanza dallo specchio, dall’altra parte: riga e colonna si scambiano.',
    centro: 'Ogni casella va dalla parte opposta del punto, alla stessa distanza: chi è in alto a sinistra finisce in basso a destra.',
  };
  return [
    regola[r.asse],
    `Parti dalla casella più vicina ${r.asse === 'centro' ? 'al punto' : 'allo specchio'}: ${posto(r, da)}.`,
    `La sua immagine è in ${posto(r, riflessa(r, da))}.`,
  ];
}

export function soluzione(r: RoundSpecchio): string {
  switch (r.asse) {
    case 'verticale':
      return 'Stessa riga, stessa distanza dallo specchio: destra e sinistra si scambiano.';
    case 'orizzontale':
      return 'Stessa colonna, stessa distanza dallo specchio: sopra e sotto si scambiano.';
    case 'diagonale':
      return 'Nello specchio in diagonale righe e colonne si scambiano.';
    case 'centro':
      return 'Col mezzo giro si scambiano sia sopra e sotto, sia destra e sinistra.';
  }
}
