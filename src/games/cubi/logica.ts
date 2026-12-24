import type { Rng } from '../../engine/caso.ts';
import { intero, scegli } from '../../engine/caso.ts';

/**
 * «Quanti cubi?» — una pila di cubetti in assonometria: quanti sono in tutto?
 *
 * La pila è una mappa di altezze «a scalinata»: andando verso chi guarda (x o y che
 * crescono) le altezze non salgono mai. Così la cima di ogni colonna si vede per
 * intero e il totale si ricava dal disegno: è la somma delle colonne.
 *
 * Regola di papà: i trucchi da smontare sono «conto solo quelli che vedo» e «guardo solo
 * le tre risposte». Perciò si parte dalle risposte: prima i tre numeri, poi si tira a
 * sorte quale è il totale, infine si cerca una pila con quel totale in cui gli altri due
 * siano errori plausibili. I tre numeri non sanno quale è il giusto, quindi non lo dicono.
 */

/** `altezze[x]![y]!`: quanti cubi nella colonna; 0 = casella vuota, solo sul davanti. */
export type Pila = number[][];
export type RoundCubi = {
  altezze: Pila;
  totale: number;
  /** Quanti cubi mostrano almeno una faccia. */
  visibili: number;
  /** Tre numeri diversi, in ordine crescente. */
  opzioni: number[];
};

/** Altezza della colonna; fuori dalla base è 0. */
export function altezza(p: Pila, x: number, y: number): number {
  return p[x]?.[y] ?? 0;
}

export function contaTotale(p: Pila): number {
  return p.reduce((s, fila) => s + fila.reduce((a, b) => a + b, 0), 0);
}

// ── Il disegno ───────────────────────────────────────────────────────────

export type Lato = 'sopra' | 'destra' | 'sinistra';
/** Punto sulla griglia isometrica: a = x − y, b = x + y − 2z. */
export type Nodo = readonly [a: number, b: number];
export type Faccia = { x: number; y: number; z: number; lato: Lato; nodi: readonly [Nodo, Nodo, Nodo, Nodo] };

export function nodo(x: number, y: number, z: number): Nodo {
  return [x - y, x + y - 2 * z];
}

/** Una faccia del cubo che occupa da (x, y, z) a (x+1, y+1, z+1). */
export function faccia(x: number, y: number, z: number, lato: Lato): Faccia {
  const t = z + 1;
  const nodi =
    lato === 'sopra'
      ? ([nodo(x + 1, y, t), nodo(x, y, t), nodo(x, y + 1, t), nodo(x + 1, y + 1, t)] as const)
      : lato === 'destra'
        ? ([nodo(x + 1, y, t), nodo(x + 1, y + 1, t), nodo(x + 1, y + 1, z), nodo(x + 1, y, z)] as const)
        : ([nodo(x, y + 1, t), nodo(x + 1, y + 1, t), nodo(x + 1, y + 1, z), nodo(x, y + 1, z)] as const);
  return { x, y, z, lato, nodi };
}

/** Le facce in vista, dal fondo verso chi guarda e dal basso in alto. */
export function facceVisibili(p: Pila): Faccia[] {
  const out: Faccia[] = [];
  p.forEach((fila, x) =>
    fila.forEach((h, y) => {
      for (let z = 0; z < h; z++) {
        if (altezza(p, x + 1, y) <= z) out.push(faccia(x, y, z, 'destra'));
        if (altezza(p, x, y + 1) <= z) out.push(faccia(x, y, z, 'sinistra'));
        if (z === h - 1) out.push(faccia(x, y, z, 'sopra'));
      }
    }),
  );
  return out;
}

export function contaVisibili(p: Pila): number {
  return new Set(facceVisibili(p).map((f) => `${f.x},${f.y},${f.z}`)).size;
}

// ── Il generatore ────────────────────────────────────────────────────────

type Base = readonly [number, number];
type Fascia = { basi: readonly Base[]; max: number; da: number; a: number; vuote: boolean; lontani: number };

/** `lontani`: di quanto, al massimo, i visibili stanno sotto la risposta più piccola. */
function fascia(d: number): Fascia {
  const tra = (da: number, a: number, t: number) => Math.round(da + (a - da) * t);
  if (d < 2) {
    const basi: readonly Base[] = d < 1 ? [[2, 2], [3, 1], [1, 3]] : [[2, 2], [3, 2], [2, 3]];
    return { basi, max: 2, da: d < 1 ? 3 : 4, a: tra(5, 7, Math.min(1, d)), vuote: false, lontani: 0 };
  }
  if (d < 5) {
    const t = (d - 2) / 3;
    return { basi: [[3, 2], [2, 3], [3, 3]], max: 3, da: tra(7, 10, t), a: tra(10, 14, t), vuote: true, lontani: 2 };
  }
  if (d < 8) {
    const t = (d - 5) / 3;
    return { basi: [[3, 3]], max: 4, da: tra(12, 16, t), a: tra(16, 22, t), vuote: true, lontani: 4 };
  }
  const t = (d - 8) / 2;
  return { basi: [[4, 3], [3, 4], [4, 4]], max: 4, da: tra(18, 24, t), a: tra(26, 36, t), vuote: true, lontani: 8 };
}

/** Una pila di `totale` cubi (di più o di meno se non ci stanno: chi chiama ricontrolla).
 *  Un piano pieno, qualche casella tolta sul davanti, poi un cubo alla volta dove la scalinata regge. */
function costruisci(f: Fascia, totale: number, rng: Rng): Pila {
  const [largo, fondo] = scegli(rng, f.basi);
  const area = largo * fondo;
  const p: Pila = Array.from({ length: largo }, () => Array.from({ length: fondo }, () => 1));
  const caselle = p.flatMap((fila, x) => fila.map((_, y) => ({ x, y })));
  const cambia = (x: number, y: number, di: number) => {
    const fila = p[x];
    if (fila) fila[y] = (fila[y] ?? 0) + di;
  };
  const vuote = f.vuote ? intero(rng, 0, Math.floor(area / 4)) : 0;
  for (let i = 0; i < vuote; i++) {
    const orlo = caselle.filter(({ x, y }) => altezza(p, x, y) === 1 && altezza(p, x + 1, y) === 0 && altezza(p, x, y + 1) === 0);
    const c = scegli(rng, orlo);
    cambia(c.x, c.y, -1);
  }
  for (let n = area - vuote; n < totale; n++) {
    const posti = caselle.filter(({ x, y }) => {
      const h = altezza(p, x, y);
      return h > 0 && h < f.max && (x === 0 || altezza(p, x - 1, y) > h) && (y === 0 || altezza(p, x, y - 1) > h);
    });
    if (posti.length === 0) break;
    const c = scegli(rng, posti);
    cambia(c.x, c.y, 1);
  }
  return p;
}

/** Lo scarto massimo fra due risposte vicine: resta corto mentre i cubi crescono, quindi in proporzione si stringe. */
const SCARTO = 3;
/** Ogni quanto la risposta più piccola è proprio il numero dei visibili (quando non è la giusta). */
const QUOTA_VISIBILI = 0.3;
const TENTATIVI = 60;

/** Tre numeri in ordine crescente, tutti possibili come totale in questa fascia. */
function terna(f: Fascia, rng: Rng): [number, number, number] {
  const spazio = f.a - f.da;
  const g1 = intero(rng, 1, Math.min(SCARTO, spazio - 1));
  const g2 = intero(rng, 1, Math.min(SCARTO, spazio - g1));
  // Scambiati a caso: il primo scarto non deve essere di solito il più largo.
  const [a, b] = rng() < 0.5 ? [g1, g2] : [g2, g1];
  const primo = intero(rng, f.da, f.a - a - b);
  return [primo, primo + a, primo + a + b];
}

/** I totali di chi sbaglia: un cubo nascosto saltato o uno contato in più, solo i visibili, una colonna mezza nascosta saltata o contata due volte, uno strato o i nascosti contati due volte. */
export function erroriPlausibili(p: Pila): Set<number> {
  const totale = contaTotale(p);
  const visibili = contaVisibili(p);
  const errori = new Set([visibili, 2 * totale - visibili, totale + 1]);
  if (visibili < totale) errori.add(totale - 1);
  const inVista = new Set(facceVisibili(p).map((f) => `${f.x},${f.y},${f.z}`));
  const strati: number[] = [];
  p.forEach((fila, x) =>
    fila.forEach((h, y) => {
      let coperta = false;
      for (let z = 0; z < h; z++) {
        strati[z] = (strati[z] ?? 0) + 1;
        if (!inVista.has(`${x},${y},${z}`)) coperta = true;
      }
      if (coperta) errori.add(totale - h).add(totale + h);
    }),
  );
  for (const n of strati) errori.add(totale + n);
  errori.delete(totale);
  return errori;
}

export function genera(difficolta: number, rng: Rng, precedente?: RoundCubi): RoundCubi {
  const d = Math.min(10, Math.max(0, difficolta));
  const prima = JSON.stringify(precedente?.altezze);
  // Quasi sempre basta il primo giro: si rifà tutto se l'unica pila con quel totale è la precedente.
  for (let giro = 0; giro < 50; giro++) {
    const r = prova(d, rng, prima);
    if (r) return r;
  }
  // Non succede mai nelle misure: una pila fissa, diversa dalla precedente.
  const riserva: Pila = prima === '[[2,2],[2,1]]' ? [[2, 2], [2, 2]] : [[2, 2], [2, 1]];
  const n = contaTotale(riserva);
  return { altezze: riserva, totale: n, visibili: contaVisibili(riserva), opzioni: [n - 1, n, n + 1] };
}

/** Un quesito intero, o null se con quel totale non esce una pila diversa da `prima`. */
function prova(d: number, rng: Rng, prima: string | undefined): RoundCubi | null {
  const f = fascia(d);
  // La terna e la giusta si decidono qui e non cambiano più: se una pila non va si cambia
  // la pila. Rifare la terna farebbe dipendere i numeri dalla posizione della giusta.
  const opzioni = terna(f, rng);
  const totale = scegli(rng, opzioni);
  const minima = opzioni[0];
  // Quanto stanno sotto la minima i visibili: stessa regola ovunque sia la giusta.
  const sotto = totale !== minima && rng() < QUOTA_VISIBILI ? 0 : intero(rng, 1, Math.max(1, f.lontani));
  let migliore: RoundCubi | null = null;
  let voto = Infinity;
  for (let t = 0; t < TENTATIVI; t++) {
    const altezze = costruisci(f, totale, rng);
    if (contaTotale(altezze) !== totale || JSON.stringify(altezze) === prima) continue;
    const visibili = contaVisibili(altezze);
    const r = { altezze, totale, visibili, opzioni: [...opzioni] };
    if (d < 2) return r;
    if (visibili === totale) continue;
    const distanza = minima - visibili;
    // Se i visibili devono stare sotto la minima, raggiungerla o superarla costa caro.
    const base = 2 * Math.abs(distanza - sotto) + (sotto > 0 && distanza <= 0 ? 20 : 0);
    if (base >= voto) continue;
    const errori = erroriPlausibili(altezze);
    const strane = opzioni.filter((o) => o !== totale && !errori.has(o)).length;
    const v = base + strane;
    if (v < voto) {
      voto = v;
      migliore = r;
    }
    if (v === 0) break;
  }
  return migliore;
}

/** 7 s più 0,35 s per cubo, al massimo 16 s. */
export function tempo(r: RoundCubi): number {
  return Math.min(16000, 7000 + 350 * r.totale);
}
