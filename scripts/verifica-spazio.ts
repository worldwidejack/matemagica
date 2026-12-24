/**
 * Verifica di «Chi copre di più?»: 10.000 quesiti per fascia di difficoltà.
 * Geometria ricontrollata senza le funzioni del gioco (area col teorema di Pick),
 * forbici delle differenze, varietà trucchi ingenui e trucchi del margine
 * (la regola di papà).
 *
 *   node scripts/verifica-spazio.ts
 */
import { rngConSeme } from '../src/engine/caso.ts';
import * as g from '../src/games/spazio/logica.ts';

const N = 10000;
const rng = rngConSeme(24);
let problemi = 0;

function controlla(cond: boolean, msg: string) {
  if (cond) return;
  problemi++;
  if (problemi < 15) console.log('  ✗ ' + msg);
}

type P = g.Punto;
const lati = (p: readonly P[]) => p.map((a, i): [P, P] => [a, p[(i + 1) % p.length]!]);
const verso = (a: P, b: P, c: P) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
const sul = (a: P, b: P, c: P) =>
  verso(a, b, c) === 0 &&
  c[0] >= Math.min(a[0], b[0]) && c[0] <= Math.max(a[0], b[0]) &&
  c[1] >= Math.min(a[1], b[1]) && c[1] <= Math.max(a[1], b[1]);
const siToccano = ([a, b]: [P, P], [c, d]: [P, P]) =>
  (verso(a, b, c) * verso(a, b, d) < 0 && verso(c, d, a) * verso(c, d, b) < 0) ||
  sul(a, b, c) || sul(a, b, d) || sul(c, d, a) || sul(c, d, b);

/** Lati non vicini mai a contatto; lati vicini mai allineati (niente vertici finti o ripiegati). */
function semplice(p: readonly P[]): boolean {
  const l = lati(p);
  for (let i = 0; i < l.length; i++) {
    const [a, b] = l[i]!;
    if (verso(a, b, l[(i + 1) % l.length]![1]) === 0) return false;
    for (let j = i + 2; j < l.length; j++) {
      if (i === 0 && j === l.length - 1) continue;
      if (siToccano(l[i]!, l[j]!)) return false;
    }
  }
  return p.length >= 3;
}

/** Pick: incroci interni + incroci sul bordo / 2 − 1. */
function areaPick(p: readonly P[]): number {
  const l = lati(p);
  let interni = 0;
  let bordo = 0;
  for (let x = -1; x <= 9; x++) {
    for (let y = -1; y <= 6; y++) {
      if (l.some(([a, b]) => sul(a, b, [x, y]))) {
        bordo++;
        continue;
      }
      let dentro = false;
      for (const [a, b] of l) {
        if (a[1] > y !== b[1] > y && x < a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])) dentro = !dentro;
      }
      if (dentro) interni++;
    }
  }
  return interni + bordo / 2 - 1;
}

const estremo = (p: readonly P[], k: 0 | 1) => Math.max(...p.map((v) => v[k])) - Math.min(...p.map((v) => v[k]));
const contorno = (p: readonly P[]) => lati(p).reduce((s, [a, b]) => s + Math.hypot(a[0] - b[0], a[1] - b[1]), 0);
/** Dalla più semplice alla più complicata. */
const SEMPLICITA: g.Famiglia[] = ['rettangolo', 'triangolo-rettangolo', 'triangolo', 'parallelogramma', 'trapezio', 'ortogonale', 'composta'];

const TRUCCHI: [string, (f: g.Figura) => number][] = [
  ['più alta', (f) => estremo(f.punti, 1)],
  ['più larga', (f) => estremo(f.punti, 0)],
  ['riquadro', (f) => estremo(f.punti, 0) * estremo(f.punti, 1)],
  ['perimetro', (f) => contorno(f.punti)],
  ['più vertici', (f) => f.punti.length],
  ['più semplice', (f) => -SEMPLICITA.indexOf(f.famiglia)],
];

/**
 * Trucchi del margine: «vince la più grande (di riquadro, contorno…) solo se supera l'altra di
 * almeno s volte, altrimenti l'altra», e il suo contrario. La soglia s migliore si impara sui
 * quesiti pari e si prova sui dispari: così il numero non è gonfiato dalla scelta.
 */
const MARGINI: [string, (f: g.Figura) => number][] = [
  ['riquadro', (f) => estremo(f.punti, 0) * estremo(f.punti, 1)],
  ['perimetro', (f) => contorno(f.punti)],
  ['altezza', (f) => estremo(f.punti, 1)],
  ['larghezza', (f) => estremo(f.punti, 0)],
];
const MARGINE_MAX = 0.58;
/** Rapporto fra la misura maggiore e la minore; `vince`: la maggiore copre di più (null se pari). */
type Caso = { rapporto: number; vince: boolean | null };

function riesce(casi: readonly Caso[], soglia: number): number {
  const colpi = casi.reduce(
    (s, c) => s + (c.vince === null ? 0.5 : c.rapporto >= soglia - 1e-9 === c.vince ? 1 : 0), 0);
  return colpi / casi.length;
}

function margine(casi: readonly Caso[]): { soglia: number; quota: number } {
  const studio = casi.filter((_, i) => i % 2 === 0);
  const prova = casi.filter((_, i) => i % 2 === 1);
  let soglia = 1;
  let meglio = 0.5;
  for (let i = 0; i <= 200; i++) {
    const s = 1 + i * 0.02;
    const q = riesce(studio, s);
    if (Math.abs(q - 0.5) > Math.abs(meglio - 0.5)) [soglia, meglio] = [s, q];
  }
  const q = riesce(prova, soglia);
  return { soglia, quota: meglio >= 0.5 ? q : 1 - q };
}

const FASCE = [
  { nome: '0–1', da: 0, a: 1, diff: [1, 24], aree: [0.5, 40] },
  { nome: '2–4', da: 2, a: 4, diff: [2, 4], aree: [6, 20] },
  { nome: '5–7', da: 5, a: 7, diff: [1, 3], aree: [0.5, 40] },
  { nome: '8–10', da: 8, a: 10, diff: [0.5, 2], aree: [12, 30] },
] as const;

const pct = (x: number) => `${((100 * x) / N).toFixed(1)}%`;
const tabella: Record<string, Record<string, string | number>> = {};
const tabellaMargini: Record<string, Record<string, string>> = {};
const durate: number[] = [];

for (const fascia of FASCE) {
  let prima = 0;
  let diffMin = Infinity;
  let diffMax = 0;
  let relMin = Infinity;
  let areaMin = Infinity;
  let areaMax = 0;
  const punti = TRUCCHI.map(() => 0);
  const casi = MARGINI.map((): Caso[] => []);
  const coppie = new Set<string>();
  const vinte = new Map<g.Famiglia, [number, number]>();
  let precedente: g.RoundSpazio | undefined;

  for (let k = 0; k < N; k++) {
    const d = fascia.da + ((fascia.a - fascia.da) * k) / (N - 1);
    const t = performance.now();
    const r: g.RoundSpazio = g.genera(d, rng, precedente);
    durate.push(performance.now() - t);
    const chi = `d ${d.toFixed(2)} ${JSON.stringify(r.figure.map((f) => f.punti))}`;
    controlla(JSON.stringify(r) !== JSON.stringify(precedente), `${chi}: uguale al precedente`);
    precedente = r;

    const aree = r.figure.map((f) => {
      const area = areaPick(f.punti);
      controlla(f.punti.flat().every(Number.isInteger), `${chi}: vertici non interi`);
      controlla(semplice(f.punti), `${chi}: poligono non semplice`);
      controlla(area > 0 && area === f.area, `${chi}: area ${f.area}, ricalcolata ${area}`);
      controlla(f.punti.every(([x, y]) => x >= 0 && x <= 8 && y >= 0 && y <= 5), `${chi}: fuori da 8 × 5`);
      controlla(f.w === estremo(f.punti, 0) && f.h === estremo(f.punti, 1), `${chi}: misure del riquadro`);
      controlla(area >= fascia.aree[0] && area <= fascia.aree[1], `${chi}: area ${area} fuori fascia`);
      areaMin = Math.min(areaMin, area);
      areaMax = Math.max(areaMax, area);
      return area;
    });
    const [a, b] = [aree[0]!, aree[1]!];
    const diff = Math.abs(a - b);
    const rel = diff / Math.max(a, b);
    controlla(diff > 0, `${chi}: aree uguali`);
    controlla(diff >= fascia.diff[0] && diff <= fascia.diff[1], `${chi}: differenza ${diff}`);
    if (fascia.da === 0) controlla(rel >= 0.3, `${chi}: differenza solo ${rel}`);
    diffMin = Math.min(diffMin, diff);
    diffMax = Math.max(diffMax, diff);
    relMin = Math.min(relMin, rel);

    const v: g.Indice = a > b ? 0 : 1;
    controlla(g.giusta(r, v) && !g.giusta(r, v === 0 ? 1 : 0), `${chi}: check sbagliato`);
    const ms = g.tempo(r, d);
    controlla(ms >= 6000 && ms <= 15000, `${chi}: tempo ${ms}`);
    if (v === 0) prima++;
    const [f0, f1] = r.figure;
    TRUCCHI.forEach(([, misura], i) => {
      const s = misura(f0) - misura(f1);
      punti[i]! += Math.abs(s) < 1e-9 ? 0.5 : s > 0 === (v === 0) ? 1 : 0;
    });
    MARGINI.forEach(([, misura], i) => {
      const [m0, m1] = [misura(f0), misura(f1)];
      const pari = Math.abs(m0 - m1) < 1e-9;
      casi[i]!.push({ rapporto: Math.max(m0, m1) / Math.min(m0, m1), vince: pari ? null : m0 > m1 === (v === 0) });
    });
    if (f0.famiglia !== f1.famiglia) {
      r.figure.forEach((f, i) => {
        const c = vinte.get(f.famiglia) ?? [0, 0];
        vinte.set(f.famiglia, [c[0] + (i === v ? 1 : 0), c[1] + 1]);
      });
    }
    // La stessa coppia scambiata di posto conta una volta sola.
    coppie.add(r.figure.map((f) => JSON.stringify(f.punti)).sort().join('|'));
  }

  controlla(prima / N >= 0.47 && prima / N <= 0.53, `${fascia.nome}: maggiore prima nel ${pct(prima)}`);
  const margini = casi.map(margine);
  tabellaMargini[fascia.nome] = Object.fromEntries(
    margini.map((m, i) => [MARGINI[i]![0], `${(100 * m.quota).toFixed(1)}% (×${m.soglia.toFixed(2)})`]));
  if (fascia.da >= 2) {
    margini.forEach(({ soglia, quota }, i) => {
      controlla(quota <= MARGINE_MAX,
        `${fascia.nome}: margine «${MARGINI[i]![0]}» ×${soglia.toFixed(2)} indovina il ${(100 * quota).toFixed(1)}%`);
    });
    TRUCCHI.forEach(([nome], i) => {
      const q = punti[i]! / N;
      controlla(q >= 0.38 && q <= 0.62, `${fascia.nome}: «${nome}» indovina il ${pct(punti[i]!)}`);
    });
    controlla(coppie.size >= 300, `${fascia.nome}: solo ${coppie.size} coppie diverse`);
  }
  tabella[fascia.nome] = {
    prima: pct(prima),
    ...Object.fromEntries(TRUCCHI.map(([nome], i) => [nome, pct(punti[i]!)])),
    aree: `${areaMin}–${areaMax}`,
    diff: `${diffMin}–${diffMax}`,
    'diff rel min': `${Math.round(relMin * 100)}%`,
    coppie: coppie.size,
  };
  if (fascia.da >= 2) {
    console.log(`${fascia.nome}, vittorie contro altre famiglie: ` +
      [...vinte].map(([f, [s, n]]) => `${f} ${Math.round((100 * s) / n)}% di ${n}`).join(' · '));
  }
}

console.table(tabella);
console.log(`Trucchi del margine, con la soglia migliore (dalla fascia 2–4 al massimo ${(100 * MARGINE_MAX).toFixed(0)}%):`);
console.table(tabellaMargini);
durate.sort((x, y) => x - y);
const durata = (q: number) => `${durate[Math.floor((durate.length - 1) * q)]!.toFixed(1)} ms`;
console.log(`${durate.length} quesiti; generazione: mediana ${durata(0.5)}, 99% ${durata(0.99)}, massimo ${durata(1)}`);
console.log(problemi === 0 ? '✓ tutto a posto' : `✗ ${problemi} problemi`);
process.exit(problemi === 0 ? 0 : 1);
