import type { GameId } from '../engine/cartuccia.ts';
import type { Limiti } from '../engine/regole.ts';
import { STELLE } from './stelle.ts';

/**
 * Il sentiero: la strada principale di Matemagica. MISTO per scelta (deciso
 * con papà): i giochi e gli argomenti si alternano, così non ci si annoia su
 * un argomento che non piace. Chi vuole un gioco solo va in Palestra.
 *
 * QUI DECIDE PAPÀ l'ordine e il ritmo. Ogni riga è un livello; `storia` è la
 * storia che si sblocca completandolo. La fascia di difficoltà si calcola da
 * sola (sale con le apparizioni di quel gioco), ma si può forzare con `limiti`.
 */
type Riga = { gioco: GameId; storia?: string; limiti?: Limiti; nome?: string };

const ORDINE: Riga[] = [
  // Ordine del 24/12 (Jack: «i giochi con la geometria sono molto bellini, mettili prima
  // nel percorso»; Coppie tolta: «boring as hell»). Bozza: l'ultima parola resta a papà.
  // In ogni tappa almeno un gioco di geometria; i due preferiti di Jack (confronto e
  // bersaglio) tornano nelle tappe 1, 3, 5, 7 e 8; mai lo stesso gioco due volte di fila.
  // Il quadrato magico debutta nella tappa di Lo Shu, che ne racconta la storia.
  // ── Tappa 1: si comincia ──
  { gioco: 'stormo', nome: 'Sul filo' },
  { gioco: 'spazio' },
  { gioco: 'piu-grande' },
  { gioco: 'cubi' },
  { gioco: 'bersaglio', storia: 'gauss' },
  // ── Tappa 2: forme e specchi ──
  { gioco: 'aree' },
  { gioco: 'specchio' },
  { gioco: 'stima' },
  { gioco: 'tratto' },
  { gioco: 'catena', storia: 'al-khwarizmi' },
  // ── Tappa 3: arrivano i rompicapo coi numeri ──
  { gioco: 'piu-grande' },
  { gioco: 'quadrato' },
  { gioco: 'cubi' },
  { gioco: 'regola' },
  { gioco: 'bersaglio', storia: 'lo-shu' },
  // ── Tappa 4 ──
  { gioco: 'divisori' },
  { gioco: 'spazio' },
  { gioco: 'bilancia' },
  { gioco: 'aree' },
  { gioco: 'stima', storia: 'eratostene' },
  // ── Tappa 5 ──
  { gioco: 'specchio' },
  { gioco: 'sudoku' },
  { gioco: 'piu-grande' },
  { gioco: 'tratto' },
  { gioco: 'bersaglio', storia: 'fibonacci' },
  // ── Tappa 6 ──
  { gioco: 'catena' },
  { gioco: 'cubi' },
  { gioco: 'bilancia' },
  { gioco: 'regola' },
  { gioco: 'spazio', storia: 'zero' },
  // ── Tappa 7 ──
  { gioco: 'divisori' },
  { gioco: 'aree' },
  { gioco: 'stima' },
  { gioco: 'specchio' },
  { gioco: 'bersaglio', storia: 'archimede' },
  // ── Tappa 8: il gran finale ──
  { gioco: 'piu-grande' },
  { gioco: 'tratto' },
  { gioco: 'quadrato' },
  { gioco: 'catena' },
  { gioco: 'bilancia', storia: 'ramanujan', nome: 'Il gran finale' },
];

/**
 * I nomi delle tappe: ogni tappa è un'isola col monumento della storia del suo 5° livello
 * (gauss la torre, al-Khwarizmi l'arco, …). Le isole dipinte hanno il nome anche in
 * isole.ts (`nomeDellaTappa` preferisce quello): se papà cambia l'ordine, cambia anche qui.
 */
export const TAPPE = [
  'La torre',
  "L'arco",
  'La tartaruga',
  "L'obelisco",
  "L'albero",
  "L'anello",
  'La leva',
  "L'osservatorio",
] as const;

export type Livello = {
  /** Chiave storica dei salvataggi. Dopo la rimozione non coincide sempre col numero mostrato. */
  id: string;
  numero: number;
  gioco: GameId;
  limiti: Limiti;
  storia?: string;
  nome?: string;
  /** Incontri precedenti con il gioco lungo il percorso. */
  precedenti: number;
  debutto: boolean;
  tappa: number;
};

/** Fascia della k-esima apparizione di un gioco: parte facile e sale. */
function fasciaPer(k: number): Limiti {
  const min = Math.max(0, k * 1.1 - 1);
  const max = Math.min(10, 2.5 + k * 1.4);
  return [Math.round(min * 10) / 10, Math.round(max * 10) / 10];
}

/** Le 8 tappe scritte a mano (con papà): il viaggio dal porto alla torre. */
export const SENTIERO_BASE: Livello[] = (() => {
  const apparizioni = new Map<GameId, number>();
  return ORDINE.map((r, i) => {
    const k = apparizioni.get(r.gioco) ?? 0;
    apparizioni.set(r.gioco, k + 1);
    return {
      id: `L${i + 1}`,
      numero: i + 1,
      gioco: r.gioco,
      limiti: r.limiti ?? fasciaPer(k),
      storia: r.storia,
      nome: r.nome,
      precedenti: k,
      debutto: k === 0,
      tappa: Math.floor(i / 5) + 1,
    };
  });
})();

// ── Oltre la torre: il sentiero infinito ────────────────────────────────

/**
 * Dopo la torre il viaggio continua tra le costellazioni, all'infinito: ogni
 * tappa è una costellazione e i livelli si generano da soli. Ogni tappa
 * contiene giochi diversi (seme fisso) e la fascia di
 * difficoltà sale gradualmente, con una prova più facile per tappa.
 */
export const COSTELLAZIONI = [
  'Orsa Maggiore',
  'Cassiopea',
  'Orione',
  'Lira',
  'Cigno',
  'Andromeda',
  'Pegaso',
  'Perseo',
  'Drago',
  'Gemelli',
  'Scorpione',
  'Sagittario',
  'Aquila',
  'Corona Boreale',
  'Delfino',
  'Leone',
] as const;

/** Tappe generate da tenere pronte: ~300 livelli in più bastano per anni. */
const TAPPE_GENERATE = 60;

/** I giochi che girano nelle tappe tra le stelle. */
const ROTAZIONE: GameId[] = [
  'piu-grande',
  'catena',
  'stima',
  'bersaglio',
  'bilancia',
  'regola',
  'quadrato',
  'divisori',
  'aree',
  'sudoku',
  'cubi',
  'spazio',
  'specchio',
  'tratto',
  'misto',
];

function semeLivelli(t: number): () => number {
  let a = (t * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function nomeTappa(n: number): string {
  if (n <= TAPPE.length) return TAPPE[n - 1] ?? '';
  const k = n - TAPPE.length - 1;
  const nome = COSTELLAZIONI[k % COSTELLAZIONI.length] ?? 'Le stelle';
  const giro = Math.floor(k / COSTELLAZIONI.length);
  return giro === 0 ? nome : `${nome} ${['', 'II', 'III', 'IV', 'V', 'VI'][giro] ?? giro + 1}`;
}

const SENTIERO_STELLE: Livello[] = (() => {
  const livelli: Livello[] = [];
  const incontri = new Map(SENTIERO_BASE.map((l) => [l.gioco, l.precedenti + 1]));
  for (let t = 0; t < TAPPE_GENERATE; t++) {
    const tappa = TAPPE.length + t + 1;
    const rng = semeLivelli(tappa);
    // Conservare la pesca storica: sort con comparatore casuale dipende dal browser.
    // Cambiare algoritmo o mazzo sposterebbe esercizi già giocati su quel dispositivo.
    const giochi = [...ROTAZIONE].sort(() => rng() - 0.5).slice(0, 5);
    const respiro = Math.floor(rng() * 5);
    giochi.forEach((gioco, k) => {
      const id = `L${SENTIERO_BASE.length + t * 5 + k + 1}`;
      // Escludi la posizione originale solo DOPO la pesca. L45 conserva la carta
      // e diventa il 44 visibile. Le eventuali stelle di L44 restano nel totale storico.
      if (id === 'L44') return;
      const numero = SENTIERO_BASE.length + livelli.length + 1;
      const precedenti = incontri.get(gioco) ?? 0;
      incontri.set(gioco, precedenti + 1);
      // Evita il salto diretto a 6–9 dopo la torre. Una meccanica nuova (Misto)
      // parte dalla fascia di debutto anche se esce molte costellazioni più avanti.
      const salita = Math.min(1, t / 20);
      const ingresso = Math.max(0, 3 - t * 0.5);
      const min = Math.round((6 + salita - ingresso) * 10) / 10;
      const max = Math.round((9 + salita - ingresso) * 10) / 10;
      const [da, a] = fasciaPer(precedenti);
      const limiti: Limiti = [
        Math.min(da, k === respiro ? 3 : min),
        Math.min(a, k === respiro ? 6.5 : max),
      ];
      const storia = k === 4 ? STELLE[t]?.id : undefined;
      livelli.push({ id, numero, gioco, limiti, precedenti, debutto: precedenti === 0, tappa, storia });
    });
  }
  return livelli;
})();

/** Tutto il sentiero: le 8 tappe di papà e poi le stelle. */
export const SENTIERO: Livello[] = [...SENTIERO_BASE, ...SENTIERO_STELLE];

export const TAPPE_TOTALI = TAPPE.length + TAPPE_GENERATE;
const tappe = Array.from({ length: TAPPE_TOTALI }, () => [] as Livello[]);
for (const l of SENTIERO) tappe[l.tappa - 1]!.push(l);

/** L'Orsa Maggiore ha quattro prove. Le altre tappe ne hanno cinque. */
export function livelliTappa(tappa: number): readonly Livello[] {
  return tappe[tappa - 1] ?? [];
}
