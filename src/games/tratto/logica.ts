/**
 * «Un solo tratto»: ripassare una figura senza staccare la penna (Eulero, i ponti di Königsberg).
 *
 * Il generatore compone la figura sovrapponendo forme chiuse (quadrati, rombi, tetti…) e la loro
 * immagine allo specchio: un contorno chiuso dà a ogni punto due tratti, quindi lascia tutti pari.
 * Una linea aperta aggiunta alla fine crea i due punti dispari, cioè partenza e arrivo.
 */
import { intero, scegli, type Rng } from '../../engine/caso.ts';

export type Punto = { c: number; r: number };
export type Tratto = [number, number];

export type RoundTratto = {
  /** Colonna e riga sul reticolo, a partire da 0: solo i punti toccati da un tratto. */
  punti: Punto[];
  /** Coppie di indici di `punti`. */
  tratti: Tratto[];
  /** Una soluzione. Dipende solo dalla figura: due figure uguali sono due round uguali. */
  via: number[];
};

type Figura = Pick<RoundTratto, 'punti' | 'tratti'>;

// ── La figura ────────────────────────────────────────────────────────────

/** Quanti tratti escono da ogni punto. */
export function gradi(f: Figura): number[] {
  return f.punti.map((_, p) => f.tratti.filter(([a, b]) => a === p || b === p).length);
}

export function dispari(f: Figura): number[] {
  return gradi(f).flatMap((g, p) => (g % 2 === 1 ? [p] : []));
}

/** L'indice del tratto fra due punti, −1 se non c'è. */
export function trattoFra(f: Figura, a: number, b: number): number {
  return f.tratti.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/** I tratti già ripassati dal percorso; null se un passo non esiste o ripassa un tratto. */
export function ripassati(f: Figura, percorso: readonly number[]): Set<number> | null {
  const usati = new Set<number>();
  for (let i = 1; i < percorso.length; i++) {
    const t = trattoFra(f, percorso[i - 1]!, percorso[i]!);
    if (t < 0 || usati.has(t)) return null;
    usati.add(t);
  }
  return usati;
}

/** I punti dove la penna può andare adesso (tutti, se non è ancora partita). */
export function raggiungibili(f: Figura, percorso: readonly number[]): number[] {
  const qui = percorso.at(-1);
  if (qui === undefined) return f.punti.map((_, p) => p);
  const usati = ripassati(f, percorso) ?? new Set<number>();
  return f.tratti.flatMap(([a, b], i) => {
    if (usati.has(i)) return [];
    return a === qui ? [b] : b === qui ? [a] : [];
  });
}

export function verifica(r: RoundTratto, percorso: number[]): boolean {
  return ripassati(r, percorso)?.size === r.tratti.length;
}

// ── Il risolutore: `liberi` è una maschera di bit, un bit per tratto ─────

const uscite = (f: Figura, da: number, liberi: number): { t: number; a: number }[] =>
  f.tratti.flatMap(([a, b], t) => {
    if (!(liberi & (1 << t))) return [];
    return a === da ? [{ t, a: b }] : b === da ? [{ t, a }] : [];
  });

/** Tutti i tratti liberi si raggiungono da qui? Se no, qualcuno resterà scoperto. */
function collegati(f: Figura, da: number, liberi: number): boolean {
  let resto = liberi;
  const visti = new Set([da]);
  const coda = [da];
  for (let p = coda.pop(); p !== undefined; p = coda.pop()) {
    for (const { t, a } of uscite(f, p, resto)) {
      resto &= ~(1 << t);
      if (!visti.has(a)) {
        visti.add(a);
        coda.push(a);
      }
    }
  }
  return resto === 0;
}

const tuttiLiberi = (f: Figura) => (1 << f.tratti.length) - 1;

/** Partendo bene, una mossa è una trappola se stacca la penna da una parte dei tratti rimasti. */
const trappola = (f: Figura, liberi: number, u: { t: number; a: number }) => !collegati(f, u.a, liberi & ~(1 << u.t));

/** Dal punto di partenza `da`, una prima mossa può già rovinare tutto? */
const primaMossaFalsa = (f: Figura, da: number) => uscite(f, da, tuttiLiberi(f)).some((u) => trappola(f, tuttiLiberi(f), u));

/** Fleury: a ogni punto la prima uscita che non è una trappola. Conta anche i bivi pericolosi. */
function risolvi(f: Figura): { via: number[]; bivi: number } {
  const estremi = dispari(f);
  let qui = estremi.find((p) => primaMossaFalsa(f, p)) ?? estremi[0] ?? 0;
  let liberi = tuttiLiberi(f);
  let bivi = 0;
  const via = [qui];
  while (liberi) {
    const mosse = uscite(f, qui, liberi);
    const buone = mosse.filter((u) => !trappola(f, liberi, u));
    const scelta = buone[0];
    if (!scelta) break;
    if (buone.length < mosse.length) bivi++;
    liberi &= ~(1 << scelta.t);
    qui = scelta.a;
    via.push(qui);
  }
  return { via, bivi };
}

/** Con che probabilità riesce chi parte da `da` e poi va a caso fra i tratti liberi. */
function fortuna(f: Figura, da: number): number {
  const noti = new Map<number, number>();
  const cerca = (p: number, liberi: number): number => {
    if (!liberi) return 1;
    const chiave = liberi * 32 + p;
    const noto = noti.get(chiave);
    if (noto !== undefined) return noto;
    const mosse = uscite(f, p, liberi);
    let somma = 0;
    for (const u of mosse) if (!trappola(f, liberi, u)) somma += cerca(u.a, liberi & ~(1 << u.t));
    const q = mosse.length ? somma / mosse.length : 0;
    noti.set(chiave, q);
    return q;
  };
  return cerca(da, tuttiLiberi(f));
}

// ── Il reticolo e le forme ───────────────────────────────────────────────

/** Un tratto sul reticolo come numero di quattro cifre, sempre nello stesso verso: riga e colonna dei due capi. */
type Segno = number;
type Passo = readonly [number, number];
type Simmetria = (p: Punto) => Punto;

function segno(a: Punto, b: Punto): Segno {
  const [x, y] = [a.r * 10 + a.c, b.r * 10 + b.c];
  return x < y ? x * 100 + y : y * 100 + x;
}

const capi = (s: Segno): [number, number] => [Math.floor(s / 100), s % 100];

/** Forme chiuse, come passi da un punto al successivo. */
const FORME: readonly (readonly Passo[])[] = [
  // Quadrato e rettangoli.
  [[1, 0], [0, 1], [-1, 0], [0, -1]],
  [[1, 0], [1, 0], [0, 1], [-1, 0], [-1, 0], [0, -1]],
  [[1, 0], [0, 1], [0, 1], [-1, 0], [0, -1], [0, -1]],
  // Rombo.
  [[1, 1], [-1, 1], [-1, -1], [1, -1]],
  // Tetto, barca, vele.
  [[1, 1], [-1, 0], [-1, 0], [1, -1]],
  [[1, 0], [1, 0], [-1, 1], [-1, -1]],
  [[1, 1], [-1, 1], [0, -1], [0, -1]],
  [[0, 1], [0, 1], [-1, -1], [1, -1]],
  // Mezzi quadrati.
  [[1, 0], [0, 1], [-1, -1]],
  [[0, 1], [1, 0], [-1, -1]],
  [[1, 0], [-1, 1], [0, -1]],
  [[0, 1], [-1, 0], [1, -1]],
];

const DIREZIONI: readonly Passo[] = [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0, -1], [-1, -1], [1, -1]];

function percorri(da: Punto, passi: readonly Passo[]): Punto[] {
  const punti = [da];
  let p = da;
  for (const [dc, dr] of passi) {
    p = { c: p.c + dc, r: p.r + dr };
    punti.push(p);
  }
  return punti;
}

/** Sovrappone una linea e la sua immagine: dove due tratti coincidono si cancellano. */
function sovrapponi(figura: Set<Segno>, linea: Punto[], sim: Simmetria | null): void {
  const segni = (ps: Punto[]) => ps.slice(1).map((p, i) => segno(ps[i]!, p));
  const inverti = (ss: Segno[]) => {
    for (const s of ss) if (!figura.delete(s)) figura.add(s);
  };
  const suoi = segni(linea);
  inverti(suoi);
  if (!sim) return;
  const immagine = segni(linea.map(sim));
  if (immagine.some((s) => !suoi.includes(s))) inverti(immagine);
}

/** Dai segni alla figura, con punti e tratti in ordine fisso e l'angolo in alto a sinistra a 0,0. */
function figuraDa(segni: readonly Segno[]): Figura {
  const coppie = [...segni].sort((a, b) => a - b).map(capi);
  const nodi = [...new Set(coppie.flat())].sort((a, b) => a - b);
  const minC = Math.min(...nodi.map((n) => n % 10));
  const minR = Math.min(...nodi.map((n) => Math.floor(n / 10)));
  return {
    punti: nodi.map((n) => ({ c: (n % 10) - minC, r: Math.floor(n / 10) - minR })),
    tratti: coppie.map(([a, b]): Tratto => [nodi.indexOf(a), nodi.indexOf(b)]),
  };
}

/** Due diagonali nella stessa cella si incrocerebbero dove non c'è un punto. */
function incroci(segni: Set<Segno>): boolean {
  for (const s of segni) {
    const [a, b] = capi(s);
    // Da un angolo della cella a quello opposto: 11 scende a destra, 9 scende a sinistra.
    if (b - a === 11 && segni.has((a + 1) * 100 + b - 1)) return true;
  }
  return false;
}

/** Quanti punti sono dispari e quante code (punti con un tratto solo): i controlli più rapidi. */
function estremita(segni: Set<Segno>): { dispari: number; code: number } {
  const conti = new Map<number, number>();
  for (const s of segni) for (const n of capi(s)) conti.set(n, (conti.get(n) ?? 0) + 1);
  const g = [...conti.values()];
  return { dispari: g.filter((x) => x % 2 === 1).length, code: g.filter((x) => x === 1).length };
}

// ── Il generatore ────────────────────────────────────────────────────────

type Fascia = {
  da: number;
  a: number;
  tratti: readonly [number, number];
  /** [colonne, righe] */
  reticoli: readonly Passo[];
  forme: readonly [number, number];
  puntiMin: number;
  /** Tetto alla riuscita media di chi parte da un punto dispari e poi va a caso (sotto i 10 tratti il minimo è circa 0,56). */
  fortunaMax: number;
  /** Bivi pericolosi lungo la soluzione. */
  biviMin: number;
  riserva: readonly Segno[];
};

const FASCE: readonly Fascia[] = [
  { da: 0, a: 1, tratti: [4, 6], reticoli: [[3, 3]], forme: [1, 2], puntiMin: 4, fortunaMax: 1, biviMin: 0,
    riserva: [1, 11, 111, 1121] },
  { da: 2, a: 4, tratti: [7, 9], reticoli: [[3, 3], [3, 4], [4, 3]], forme: [1, 3], puntiMin: 6, fortunaMax: 0.6, biviMin: 0,
    riserva: [110, 111, 112, 1021, 1221, 2130, 2132, 3031, 3132] },
  { da: 5, a: 7, tratti: [10, 13], reticoli: [[3, 4], [4, 3], [4, 4], [3, 5]], forme: [2, 4], puntiMin: 7, fortunaMax: 0.5, biviMin: 1,
    riserva: [110, 112, 1011, 1112, 1120, 1121, 1222, 1322, 1323, 2021, 2223] },
  { da: 8, a: 10, tratti: [14, 18], reticoli: [[4, 4], [4, 4], [3, 5]], forme: [3, 6], puntiMin: 9, fortunaMax: 0.35, biviMin: 3,
    riserva: [1, 10, 102, 110, 111, 212, 1112, 1121, 2131, 3040, 3041, 3132, 3141, 3242, 4041, 4142] },
];

type Specie = 'specchio' | 'sdraiata' | 'girandola' | 'libera';

/** Quasi sempre destra e sinistra si rispecchiano: è quello che la fa sembrare un disegno. */
function specie(rng: Rng): Specie {
  const x = rng();
  return x < 0.7 ? 'specchio' : x < 0.8 ? 'sdraiata' : x < 0.9 ? 'girandola' : 'libera';
}

function simmetria(tipo: Specie, colonne: number, righe: number): Simmetria | null {
  if (tipo === 'specchio') return (p) => ({ c: colonne - 1 - p.c, r: p.r });
  if (tipo === 'sdraiata') return (p) => ({ c: p.c, r: righe - 1 - p.r });
  if (tipo === 'girandola') return (p) => ({ c: colonne - 1 - p.c, r: righe - 1 - p.r });
  return null;
}

function schizzo(f: Fascia, tipo: Specie, aperta: boolean, rng: Rng): Set<Segno> {
  const [colonne, righe] = scegli(rng, f.reticoli);
  const dentro = (p: Punto) => p.c >= 0 && p.c < colonne && p.r >= 0 && p.r < righe;
  const aCaso = (): Punto => ({ c: intero(rng, 0, colonne - 1), r: intero(rng, 0, righe - 1) });
  const sim = simmetria(tipo, colonne, righe);
  const figura = new Set<Segno>();
  for (let k = intero(rng, f.forme[0], f.forme[1]); k > 0; ) {
    const linea = percorri(aCaso(), scegli(rng, FORME));
    if (!linea.every(dentro)) continue;
    sovrapponi(figura, linea, sim);
    k--;
  }
  if (aperta) {
    // Una linea dritta, o piegata una volta.
    const passo = scegli(rng, DIREZIONI);
    const passi = Array.from({ length: intero(rng, 1, 2) }, () => passo);
    if (rng() < 0.3) passi.push(scegli(rng, DIREZIONI));
    const linea = percorri(aCaso(), passi);
    if (linea.every(dentro)) sovrapponi(figura, linea, sim);
  }
  return figura;
}

function adatta(f: Fascia, fig: Figura): RoundTratto | null {
  if (fig.punti.length < f.puntiMin || !collegati(fig, 0, tuttiLiberi(fig))) return null;
  const estremi = dispari(fig);
  if (f.da === 5 && !estremi.some((p) => primaMossaFalsa(fig, p))) return null;
  const { via, bivi } = risolvi(fig);
  if (bivi < f.biviMin) return null;
  const media = (da: number[]) => da.reduce((somma, p) => somma + fortuna(fig, p), 0) / da.length;
  // Tutta pari si parte ovunque: se nemmeno un passo può rovinarla (un giro solo) non c'è niente da pensare.
  if (estremi.length ? media(estremi) > f.fortunaMax : media(fig.punti.map((_, p) => p)) === 1) return null;
  return { ...fig, via };
}

export function genera(difficolta: number, rng: Rng): RoundTratto {
  const d = Math.min(10, Math.max(0, difficolta));
  const f = FASCE.findLast((x) => d >= x.da) ?? FASCE[0]!;
  const [min, max] = f.tratti;
  // Dentro la fascia i tratti crescono con la difficoltà, con un po’ di gioco.
  const centro = min + Math.min(1, (d - f.da) / (f.a - f.da)) * (max - min);
  const vicini = (n: number) => n >= min && n <= max && Math.abs(n - centro) <= 2;
  // Al debutto quasi sempre due punti dispari: si impara che conta da dove si parte.
  const aperta = f.da > 0 || rng() < 0.8;
  // La simmetria si sceglie prima: se si cambiasse a ogni prova vincerebbero le figure storte.
  // Ma le figure simmetriche con abbastanza trappole sono poche: dopo un po' di prove a vuoto si disegna libero.
  let tipo = specie(rng);
  for (let t = 1; t < 5000; t++) {
    if (t === 600) tipo = 'libera';
    const segni = schizzo(f, tipo, aperta, rng);
    if (!vicini(segni.size) || incroci(segni)) continue;
    const e = estremita(segni);
    // Al massimo una coda (il filo di un aquilone): più code sono rami, non un disegno.
    if (e.dispari !== (aperta ? 2 : 0) || e.code > 1) continue;
    const round = adatta(f, figuraDa([...segni]));
    // Al debutto le figure che riescono sempre dal punto giusto sono poche e tornerebbero di continuo: se ne scarta la gran parte.
    if (round && f.da === 0 && dispari(round).every((p) => fortuna(round, p) === 1) && rng() < 0.8) continue;
    if (round) return round;
  }
  return riserva(f);
}

function riserva(f: Fascia): RoundTratto {
  const fig = figuraDa(f.riserva);
  return { ...fig, via: risolvi(fig).via };
}

/** Le figure scritte a mano, una per fascia: le controlla lo script di verifica. */
export const riserve = (): RoundTratto[] => FASCE.map(riserva);

// ── Le parole ────────────────────────────────────────────────────────────

const ORDINALI = ['primo', 'secondo', 'terzo', 'quarto', 'quinto'];
const RIGHE = ['prima', 'seconda', 'terza', 'quarta', 'quinta'];

/** Dove sta un punto, contando solo i punti disegnati: «in basso a sinistra». */
export function dove(f: Figura, p: number): string {
  const { c, r } = f.punti[p]!;
  const righe = Math.max(...f.punti.map((q) => q.r)) + 1;
  const riga = f.punti.filter((q) => q.r === r).map((q) => q.c).sort((a, b) => a - b);
  const posto = riga.indexOf(c);
  const alto =
    r === 0 ? 'in alto' : r === righe - 1 ? 'in basso' : r * 2 === righe - 1 ? 'a metà altezza' : `nella ${RIGHE[r]} riga dall’alto`;
  if (riga.length === 1) return alto;
  if (posto === 0) return `${alto} a sinistra`;
  if (posto === riga.length - 1) return `${alto} a destra`;
  if (posto * 2 === riga.length - 1) return `${alto} al centro`;
  return `${alto}, ${ORDINALI[posto]} da sinistra`;
}

export function aiuti(r: RoundTratto): string[] {
  const partenza = dove(r, r.via[0]!);
  if (dispari(r).length === 0) {
    return [
      'Conta i tratti che escono da ogni punto.',
      'Da ogni punto esce un numero pari di tratti: la penna finisce dove è partita.',
      `Puoi partire da dove vuoi, per esempio dal punto ${partenza}.`,
    ];
  }
  return [
    'Conta i tratti che escono da ogni punto.',
    'Se da un punto esce un numero dispari di tratti, la penna parte o finisce lì.',
    `Parti dal punto ${partenza}.`,
  ];
}

export function soluzione(r: RoundTratto): string {
  const g = gradi(r);
  const [a, b] = [r.via[0]!, r.via.at(-1)!];
  if (a === b) {
    const numeri = [...new Set(g)].sort((x, y) => x - y).join(' o ');
    return `Da ogni punto escono ${numeri} tratti, sempre pari: si parte ovunque e si torna al via.`;
  }
  const [x, y] = [g[a]!, g[b]!];
  const conti = x === y ? (x === 1 ? 'un tratto solo' : `${x} tratti`) : `${x} e ${y} tratti`;
  return `Solo due punti hanno tratti dispari (${conti}): si parte da uno e si finisce nell’altro.`;
}
