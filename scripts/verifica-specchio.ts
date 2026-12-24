/**
 * Verifica di «Lo specchio»: 10.000 quesiti per fascia (0-1, 2-4, 5-7, 8-10).
 * Ricalcola i riflessi con i vettori, senza le funzioni del gioco, e misura i trucchi
 * (la regola di papà). Un trucco vale come riuscito se dà la FORMA giusta, ovunque la
 * si appoggi: è più severo che confrontare le posizioni.
 *
 *   node scripts/verifica-specchio.ts
 */
import { rngConSeme } from '../src/engine/caso.ts';
import * as g from '../src/games/specchio/logica.ts';

const rng = rngConSeme(24);
const N = 10_000;
let problemi = 0;

function controlla(cond: boolean, msg: string) {
  if (!cond) {
    problemi++;
    if (problemi < 15) console.log('  ✗ ' + msg);
  }
}

type P = [x: number, y: number];
const ASSI: g.Asse[] = ['verticale', 'orizzontale', 'diagonale', 'centro'];

/** Coordinate doppie dal centro della griglia, così restano intere. */
const punto = (r: g.RoundSpecchio, i: number): P => [2 * (i % r.colonne) - r.colonne + 1, 2 * Math.floor(i / r.colonne) - r.righe + 1];
const indice = (r: g.RoundSpecchio, [x, y]: P) => ((y + r.righe - 1) / 2) * r.colonne + (x + r.colonne - 1) / 2;

/** Riflessione rispetto alla retta per il centro con normale n: p − 2(p·n)n / (n·n). */
const NORMALI: Record<Exclude<g.Asse, 'centro'>, P> = { verticale: [1, 0], orizzontale: [0, 1], diagonale: [1, -1] };
function trasforma(asse: g.Asse, [x, y]: P): P {
  if (asse === 'centro') return [-x, -y];
  const [a, b] = NORMALI[asse];
  const k = (2 * (x * a + y * b)) / (a * a + b * b);
  return [x - k * a, y - k * b];
}

/** La parte del giocatore: oltre lo specchio; col punto basta non stare sulla figura né sul centro. */
function oltre(asse: g.Asse, [x, y]: P): boolean {
  if (asse === 'verticale') return x > 0;
  if (asse === 'orizzontale') return y > 0;
  if (asse === 'diagonale') return x > y;
  return x !== 0 || y !== 0;
}

function forma(punti: P[]): string {
  const x0 = Math.min(...punti.map((p) => p[0]));
  const y0 = Math.min(...punti.map((p) => p[1]));
  return punti.map(([x, y]) => `${x - x0}:${y - y0}`).sort().join(' ');
}

type Fascia = { nome: string; da: number; a: number; min: number; max: number; assi: g.Asse[] };
const FASCE: Fascia[] = [
  { nome: '0-1', da: 0, a: 1, min: 3, max: 3, assi: ['verticale'] },
  { nome: '2-4', da: 2, a: 4, min: 4, max: 6, assi: ['verticale', 'orizzontale'] },
  { nome: '5-7', da: 5, a: 7, min: 4, max: 6, assi: ASSI },
  { nome: '8-10', da: 8, a: 10, min: 6, max: 9, assi: ['diagonale', 'centro'] },
];

const pc = (x: number, n: number) => (n === 0 ? '–' : `${((x / n) * 100).toFixed(1)}%`).padStart(6);
const righe: string[] = [];
const esempi: string[] = [];

for (const f of FASCE) {
  const quanti: Record<g.Asse, number> = { verticale: 0, orizzontale: 0, diagonale: 0, centro: 0 };
  const caselle = new Map<number, number>();
  const figure = new Set<string>();
  let copia = 0;
  let comeVerticale = 0;
  let comeOrizzontale = 0;
  for (let k = 0; k < N; k++) {
    // Difficoltà continua, estremi compresi.
    const d = k % 10 === 0 ? f.da : k % 10 === 1 ? f.a : f.da + rng() * (f.a - f.da);
    const r = g.genera(d, rng);
    const id = `d${d.toFixed(2)} ${r.asse} ${r.righe}×${r.colonne} [${r.figura.join(',')}]`;
    const punti = r.figura.map((i) => punto(r, i));
    const attesa = punti.map((p) => trasforma(r.asse, p));
    const attesi = attesa.map((p) => indice(r, p));

    controlla(f.assi.includes(r.asse), `${id}: asse fuori fascia`);
    controlla(r.righe <= 6 && r.colonne <= 6, `${id}: griglia troppo grande`);
    if (f.nome === '0-1') controlla(r.righe === 4 && r.colonne === 6, `${id}: griglia diversa da 6 × 4`);
    if (f.nome === '8-10') controlla(r.righe === 6 && r.colonne === 6, `${id}: griglia diversa da 6 × 6`);
    if (r.asse === 'diagonale') controlla(r.righe === r.colonne, `${id}: diagonale non quadrata`);
    controlla(r.figura.length >= f.min && r.figura.length <= f.max, `${id}: ${r.figura.length} caselle`);
    controlla(new Set(r.figura).size === r.figura.length, `${id}: caselle ripetute`);
    controlla([...attesi].sort((a, b) => a - b).join() === r.soluzione.join(), `${id}: soluzione sbagliata`);
    controlla(r.soluzione.length === r.figura.length, `${id}: numero di caselle diverso`);
    controlla(r.soluzione.every((i) => r.zona.includes(i) && oltre(r.asse, punto(r, i))), `${id}: soluzione fuori zona`);
    controlla(r.zona.every((i) => !r.zona.includes(indice(r, trasforma(r.asse, punto(r, i))))), `${id}: zona a cavallo dello specchio`);
    controlla(r.figura.every((i) => !r.soluzione.includes(i) && !r.zona.includes(i)), `${id}: figura sovrapposta`);
    controlla(g.verifica(r, r.soluzione) && g.verifica(r, [...r.soluzione].reverse()), `${id}: check rifiuta la soluzione`);
    controlla(!g.verifica(r, r.soluzione.slice(1)) && !g.verifica(r, r.figura), `${id}: check accetta una risposta sbagliata`);
    const primo = r.soluzione[0]!;
    controlla(!g.verifica(r, r.soluzione.map(() => primo)), `${id}: check accetta doppioni`);
    if (f.da >= 2 && r.asse !== 'centro') {
      const lontane = punti.some(([x, y]) => (r.asse === 'verticale' ? -x > 1 : r.asse === 'orizzontale' ? -y > 1 : y - x > 2));
      controlla(lontane, `${id}: tutte attaccate allo specchio`);
    }
    const testi = g.aiuti(r);
    controlla(testi.length === 3 && r.soluzione.some((i) => testi[2]!.includes(g.posto(r, i))), `${id}: aiuti sbagliati`);

    const giusta = forma(attesa);
    if (forma(punti) === giusta) copia++;
    if (r.asse === 'diagonale' || r.asse === 'centro') {
      if (forma(punti.map((p) => trasforma('verticale', p))) === giusta) comeVerticale++;
      if (forma(punti.map((p) => trasforma('orizzontale', p))) === giusta) comeOrizzontale++;
    }
    quanti[r.asse]++;
    caselle.set(r.figura.length, (caselle.get(r.figura.length) ?? 0) + 1);
    figure.add(`${r.asse} ${r.righe}×${r.colonne} ${r.figura.join()}`);
    if (k >= 2 && k < 5) esempi.push(`  ${id} → [${r.soluzione.join(',')}]`);
  }

  const soglia = (cond: boolean, msg: string) => controlla(cond, `soglia ${f.nome}: ${msg}`);
  soglia(copia === 0, `copiare la figura riesce ${copia} volte`);
  soglia(comeVerticale === 0, `ribaltarla come in verticale riesce ${comeVerticale} volte`);
  soglia(comeOrizzontale === 0, `ribaltarla come in orizzontale riesce ${comeOrizzontale} volte`);
  if (f.da >= 5) {
    soglia(quanti.diagonale / N >= 0.35, 'meno del 35% di diagonali');
    soglia(quanti.centro / N >= 0.3, 'meno del 30% di mezzi giri');
  }
  if (f.nome === '2-4') {
    for (const a of ['verticale', 'orizzontale'] as const) soglia(quanti[a] / N >= 0.35 && quanti[a] / N <= 0.65, `${a} fuori da 35-65%`);
  }
  if (f.da >= 2) soglia(figure.size >= 300, `solo ${figure.size} figure diverse`);

  const storti = quanti.diagonale + quanti.centro;
  const conta = [...caselle.entries()].sort((a, b) => a[0] - b[0]).map(([n, q]) => `${n}:${Math.round((q / N) * 100)}%`).join(' ');
  righe.push(
    `  ${f.nome.padStart(6)} | ${pc(copia, N)} | ${pc(comeVerticale, storti)} | ${pc(comeOrizzontale, storti)} | ${ASSI.map((a) => pc(quanti[a], N)).join(' | ')} | ${String(figure.size).padStart(6)} | ${conta}`,
  );
}

console.log(`\nLo specchio: ${N * FASCE.length} quesiti, ${N} per fascia`);
console.log('\n  fascia |  copia | come v | come o | vertic | orizz. | diagon | centro | figure | caselle');
for (const r of righe) console.log(r);
console.log('\nEsempi:');
for (const e of esempi) console.log(e);

console.log(problemi === 0 ? '\n✓ Nessun problema.' : `\n✗ ${problemi} problemi.`);
process.exit(problemi === 0 ? 0 : 1);
