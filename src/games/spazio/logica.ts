import { intero, scegli, type Rng } from '../../engine/caso.ts';

/**
 * «Chi copre di più?» — due figure sulla stessa carta a quadretti, si tocca la più estesa.
 *
 * Regola di papà: i trucchi ovvi sono «vince la più alta / larga / quella col contorno più
 * lungo» e «vince il rettangolo». Per smontarli ogni quesito nasce in coppia: scelte le due
 * famiglie e quale figura INGOMBRA di più (riquadro e perimetro maggiori), si cerca un caso
 * in cui l'ingombrante vince e uno in cui perde; poi decide una moneta. I due casi devono
 * essere gemelli: stesso margine d'ingombro, o quasi (vedi `gemelli`). Se per quelle famiglie
 * non esistono, la coppia si scarta: così né la famiglia, né l'ingombro, né DI QUANTO una
 * figura ingombra di più dicono mai chi vince.
 */

export type Punto = readonly [number, number];
export type Famiglia =
  | 'rettangolo'
  | 'ortogonale'
  | 'triangolo-rettangolo'
  | 'triangolo'
  | 'parallelogramma'
  | 'trapezio'
  | 'composta';
/** Vertici interi con y verso l'alto; il riquadro parte da (0, 0). */
export type Figura = { famiglia: Famiglia; punti: Punto[]; w: number; h: number; area: number };
export type Indice = 0 | 1;
export type RoundSpazio = { figure: readonly [Figura, Figura] };

export const MAX_W = 8;
export const MAX_H = 5;

/** Formula di Gauss: coi vertici interi il risultato è esatto, intero o in mezzi. */
export function areaDi(punti: readonly Punto[]): number {
  let doppia = 0;
  punti.forEach(([x, y], i) => {
    const [x2, y2] = punti[(i + 1) % punti.length]!;
    doppia += x * y2 - x2 * y;
  });
  return Math.abs(doppia) / 2;
}

function perimetro(punti: readonly Punto[]): number {
  return punti.reduce((s, [x, y], i) => {
    const [x2, y2] = punti[(i + 1) % punti.length]!;
    return s + Math.hypot(x2 - x, y2 - y);
  }, 0);
}

/** Porta il riquadro in (0, 0); null se la figura non sta in 8 × 5. */
function figura(famiglia: Famiglia, grezzi: readonly Punto[]): Figura | null {
  const x0 = Math.min(...grezzi.map((p) => p[0]));
  const y0 = Math.min(...grezzi.map((p) => p[1]));
  const punti = grezzi.map(([x, y]): Punto => [x - x0, y - y0]);
  const w = Math.max(...punti.map((p) => p[0]));
  const h = Math.max(...punti.map((p) => p[1]));
  return w > MAX_W || h > MAX_H ? null : { famiglia, punti, w, h, area: areaDi(punti) };
}

/** Specchi (e, dove si può, scambio degli assi): la stessa forma in tutti i versi. */
function gira(punti: readonly Punto[], rng: Rng, assi: boolean): Punto[] {
  const sx = rng() < 0.5 ? -1 : 1;
  const sy = rng() < 0.5 ? -1 : 1;
  const scambia = assi && rng() < 0.5;
  return punti.map(([x, y]): Punto => (scambia ? [y * sy, x * sx] : [x * sx, y * sy]));
}

/** Blocchi affiancati di altezze diverse: «L», scala, «T», «U». */
function blocchi(rng: Rng, quanti: number): Punto[] {
  const punti: Punto[] = [[0, 0]];
  const lati: Punto[] = [];
  let x = 0;
  let prima = 0;
  for (let i = 0; i < quanti; i++) {
    let h = intero(rng, 1, MAX_H);
    while (h === prima) h = intero(rng, 1, MAX_H);
    lati.push([x, h]);
    x += intero(rng, 1, 4);
    lati.push([x, h]);
    prima = h;
  }
  punti.push([x, 0], ...lati.reverse());
  return punti;
}

/** Un rettangolo con un pezzo obliquo: casetta, angolo tagliato, morso, scivolo. */
function composta(rng: Rng): Punto[] {
  const w = intero(rng, 3, MAX_W);
  const h = intero(rng, 3, MAX_H);
  const k = intero(rng, 1, w - 1);
  const q = intero(rng, 1, h - 1);
  switch (intero(rng, 0, 3)) {
    case 0:
      return [[0, 0], [w, 0], [w, q], [k, h], [0, q]];
    case 1:
      return [[0, 0], [w, 0], [w, q], [k, h], [0, h]];
    case 2:
      return [[0, 0], [w, 0], [w, h], [k, q], [0, h]];
    default: {
      const m = intero(rng, 2, w - 1);
      return [[0, 0], [w, 0], [w, q], [m, q], [intero(rng, 1, m - 1), h], [0, h]];
    }
  }
}

function disegna(famiglia: Famiglia, rng: Rng, fascia: number): Figura | null {
  const h = intero(rng, 2, MAX_H);
  switch (famiglia) {
    case 'rettangolo': {
      const w = intero(rng, 1, MAX_W);
      const alto = intero(rng, 1, MAX_H);
      return figura(famiglia, [[0, 0], [w, 0], [w, alto], [0, alto]]);
    }
    case 'ortogonale':
      return figura(famiglia, gira(blocchi(rng, intero(rng, 2, fascia >= 3 ? 4 : 3)), rng, true));
    case 'triangolo-rettangolo':
      return figura(famiglia, gira([[0, 0], [intero(rng, 2, MAX_W), 0], [0, h]], rng, false));
    case 'triangolo': {
      const b = intero(rng, 2, MAX_W);
      const punta = intero(rng, -4, MAX_W);
      if (punta === 0 || punta === b) return null;
      return figura(famiglia, gira([[0, 0], [b, 0], [punta, h]], rng, false));
    }
    case 'parallelogramma': {
      const b = intero(rng, 2, MAX_W - 1);
      const s = intero(rng, 1, 4);
      return figura(famiglia, gira([[0, 0], [b, 0], [b + s, h], [s, h]], rng, false));
    }
    case 'trapezio': {
      const b = intero(rng, 3, MAX_W);
      const c = intero(rng, 1, b - 1);
      const s = intero(rng, -2, MAX_W - c);
      return figura(famiglia, gira([[0, 0], [b, 0], [s + c, h], [s, h]], rng, false));
    }
    case 'composta':
      return figura(famiglia, gira(composta(rng), rng, true));
  }
}

const MISTE: readonly Famiglia[] = [
  'rettangolo',
  'ortogonale',
  'ortogonale',
  'triangolo-rettangolo',
  'triangolo',
  'parallelogramma',
  'trapezio',
];
const GRANDI: readonly Famiglia[] = [
  'ortogonale',
  'ortogonale',
  'composta',
  'composta',
  'composta',
  'triangolo',
  'parallelogramma',
  'trapezio',
];

/** Per fascia: aree ammesse e differenza (si stringe da `larga` a `stretta` salendo). */
type Regole = { area: readonly [number, number]; min: number; larga: number; stretta: number };
const REGOLE: readonly Regole[] = [
  { area: [3, 24], min: 1, larga: 24, stretta: 24 },
  { area: [6, 20], min: 2, larga: 4, stretta: 3 },
  { area: [6, 24], min: 1, larga: 3, stretta: 2 },
  { area: [12, 30], min: 0.5, larga: 2, stretta: 1 },
];
const INIZIO = [0, 2, 5, 8, 10] as const;

function fasciaDi(d: number): number {
  return d < 2 ? 0 : d < 5 ? 1 : d < 8 ? 2 : 3;
}

/** Differenza relativa alla maggiore: al primo gradino si deve vedere a occhio. */
const NETTA = 0.3;

function ingombraDiPiu(a: Figura, b: Figura): boolean {
  return a.w * a.h > b.w * b.h && perimetro(a.punti) > perimetro(b.punti) + 1e-9;
}

/** Quanto `a` supera `b` in riquadro, contorno e altezza (rapporti; la larghezza ne segue). */
type Margini = readonly [number, number, number];
type Candidata = { coppia: [Figura, Figura]; margini: Margini };

function marginiDi(a: Figura, b: Figura): Margini {
  return [(a.w * a.h) / (b.w * b.h), perimetro(a.punti) / perimetro(b.punti), a.h / b.h];
}

/**
 * Scarto massimo fra i margini di due gemelli: riquadro, contorno, altezza. Nell'ultima fascia
 * è più largo: lì il margine dice già poco, e coi casi più rari la ricerca sarebbe lenta.
 */
const STRETTA: Margini = [1.1, 1.06, 1.15];
const LARGA: Margini = [1.15, 1.1, 1.26];

/**
 * Senza questo, chi ingombra MOLTO di più di solito vince e chi ingombra poco di più perde:
 * bastava guardare il margine. Coi gemelli ogni margine esce tanto da vincente quanto da perdente.
 */
function gemelli(p: Margini, q: Margini, tolleranza: Margini): boolean {
  return tolleranza.every((t, i) => Math.max(p[i]! / q[i]!, q[i]! / p[i]!) <= t);
}

function coppiaDiFamiglie(fascia: number, rng: Rng): [Famiglia, Famiglia] {
  if (fascia === 0) return ['rettangolo', 'rettangolo'];
  if (fascia === 1) return rng() < 0.5 ? ['rettangolo', 'ortogonale'] : ['ortogonale', 'rettangolo'];
  const mazzo = fascia === 2 ? MISTE : GRANDI;
  return [scegli(rng, mazzo), scegli(rng, mazzo)];
}

function cerca(d: number, rng: Rng): [Figura, Figura] {
  const fascia = fasciaDi(d);
  const regole = REGOLE[fascia]!;
  const da = INIZIO[fascia]!;
  const dentro = Math.max(0, Math.min(1, (d - da) / (INIZIO[fascia + 1]! - da)));
  // A mezzi quadretti: il massimo della fascia resta raggiungibile nel suo primo tratto.
  const max = Math.round((regole.larga + (regole.stretta - regole.larga) * dentro) * 2) / 2;
  const [areaMin, areaMax] = regole.area;
  const tolleranza = fascia === 3 ? LARGA : STRETTA;

  // Le candidate restano da un giro all'altro, divise per famiglie: i gemelli si trovano prima.
  const viste = new Map<string, { vince: Candidata[]; perde: Candidata[] }>();
  for (let giro = 0; giro < 2000; giro++) {
    let [fa, fb] = coppiaDiFamiglie(fascia, rng);
    // Un rettangolo riempie il suo riquadro: se ingombra di più, copre anche di più.
    if (fascia > 0 && fa === 'rettangolo') [fa, fb] = [fb, fa];
    if (fascia > 0 && fa === 'rettangolo') continue;
    // `a` è sempre l'ingombrante: un caso in cui copre di più, uno in cui copre di meno.
    const chiave = `${fa}|${fb}`;
    const { vince, perde } = viste.get(chiave) ?? { vince: [], perde: [] };
    viste.set(chiave, { vince, perde });
    for (let t = 0; t < 200; t++) {
      const a = disegna(fa, rng, fascia);
      const b = disegna(fb, rng, fascia);
      if (!a || !b) continue;
      if (Math.min(a.area, b.area) < areaMin || Math.max(a.area, b.area) > areaMax) continue;
      const scarto = Math.abs(a.area - b.area);
      if (scarto < regole.min || scarto > max) continue;
      if (fascia === 0) {
        if (scarto / Math.max(a.area, b.area) >= NETTA) return [a, b];
        continue;
      }
      if (!ingombraDiPiu(a, b)) continue;
      const nuova: Candidata = { coppia: [a, b], margini: marginiDi(a, b) };
      const [sue, altre] = a.area > b.area ? [vince, perde] : [perde, vince];
      const gemella = altre.find((c) => gemelli(c.margini, nuova.margini, tolleranza));
      if (gemella) return rng() < 0.5 ? nuova.coppia : gemella.coppia;
      sue.push(nuova);
    }
  }
  throw new Error(`spazio: nessun quesito a difficoltà ${d}`);
}

export function genera(d: number, rng: Rng, precedente?: RoundSpazio): RoundSpazio {
  const vecchio = precedente && JSON.stringify(precedente);
  for (;;) {
    const [a, b] = cerca(d, rng);
    const round: RoundSpazio = { figure: rng() < 0.5 ? [a, b] : [b, a] };
    if (JSON.stringify(round) !== vecchio) return round;
  }
}

export function maggiore(round: RoundSpazio): Indice {
  return round.figure[0].area > round.figure[1].area ? 0 : 1;
}

export function giusta(round: RoundSpazio, scelta: Indice): boolean {
  return scelta === maggiore(round);
}

/** «12», «10½». */
export function testoArea(area: number): string {
  return Number.isInteger(area) ? String(area) : `${Math.floor(area)}½`;
}

/** Da 6 a 10 secondi; mezzo secondo in più se c'è un lato obliquo da ricomporre. */
export function tempo(round: RoundSpazio, d: number): number {
  const obliqua = round.figure.some((f) => f.famiglia !== 'rettangolo' && f.famiglia !== 'ortogonale');
  return Math.min(10000, Math.round(6000 + 350 * d) + (obliqua ? 500 : 0));
}
