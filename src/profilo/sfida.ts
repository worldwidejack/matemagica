/**
 * La sfida del giorno: ogni giorno un gioco a sorpresa, uguale per tutti nello
 * stesso giorno (il seme viene dalla data, nessun server). Conta il primo
 * tentativo; il risultato si condivide come un messaggio.
 */
import type { GameId } from '../engine/cartuccia.ts';
import { rngConSeme } from '../engine/caso.ts';

const GIOCHI_SFIDA: GameId[] = ['piu-grande', 'catena', 'stima', 'bersaglio', 'bilancia', 'regola', 'quadrato', 'misto', 'cubi', 'spazio', 'specchio', 'tratto'];

/** Hash stabile della data (FNV-1a): stesso giorno, stesso numero. */
function seme(giorno: string): number {
  let h = 2166136261;
  for (const c of `sfida-${giorno}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

export type Sfida = { giorno: string; gioco: GameId; seme: number };

/** Un giro completo in ordine a sorpresa. Il calendario è uguale su tutti i telefoni. */
function mazzo(giro: number): GameId[] {
  const rng = rngConSeme(seme(`giro-${giro}`));
  const carte = [...GIOCHI_SFIDA];
  for (let i = carte.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [carte[i], carte[j]] = [carte[j]!, carte[i]!];
  }
  return carte;
}

export function sfidaDel(giorno: string): Sfida {
  // La data è già locale. Contare i giorni in UTC evita di perdere un giorno al cambio d'ora.
  const numero = Date.parse(`${giorno}T00:00:00Z`) / 86_400_000;
  const giro = Math.floor(numero / GIOCHI_SFIDA.length);
  const carte = mazzo(giro);
  // Scambiamo solo le prime due, quindi l'ultima del giro prima è sempre quella del suo mazzo originale.
  if (carte[0] === mazzo(giro - 1).at(-1)) [carte[0], carte[1]] = [carte[1]!, carte[0]!];
  const gioco = carte[numero - giro * carte.length] ?? 'piu-grande';
  return { giorno, gioco, seme: seme(giorno) };
}

/**
 * Nella sfida conta la posizione nel mazzo, mai la bravura, gli aiuti o la
 * rapidità. Si parte con una domanda accessibile e l'ultima arriva a 5/10.
 * Senza seme il sentiero e la palestra restano adattivi.
 */
export function difficoltaRound(seme: number | undefined, indice: number, totale: number, adattiva: number): number {
  if (seme === undefined) return adattiva;
  return 1 + (4 * indice) / Math.max(1, totale - 1);
}

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

/** "8 ottobre" */
export function dataBreve(giorno: string): string {
  const [, m, g] = giorno.split('-').map(Number);
  return `${g ?? 1} ${MESI[(m ?? 1) - 1] ?? ''}`;
}
