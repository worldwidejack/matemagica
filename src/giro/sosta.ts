import { SEGNI } from '@/due/strade';
import { riproduci, type Passo } from '@/notturno/salvataggi';
import type { Op } from '@/games/bersaglio/logica';
import type { Lato } from '@/games/piu-grande/logica';
import { memoria } from '@/profilo/memoria';
import { prepara, type Progresso } from './partita';

export const CHIAVE_SOSTA = 'matemagica-sosta-v1';

export type Banco = {
  mosse: Passo[];
  indice?: number;
  segno?: Op;
  avviso?: string;
  aiuto?: boolean;
  errore?: boolean;
};
export type Centro = { via: Passo[] };
export type Sosta = {
  progresso: Progresso;
  indice: number;
  scelte: Lato[];
  banco: Banco;
  bis?: Centro;
};

export function inizio(progresso: Progresso): Sosta {
  return { progresso, indice: 0, scelte: [], banco: { mosse: [] } };
}

export function riprendi(profilo: Progresso, testo = memoria.getItem(CHIAVE_SOSTA)): Sosta {
  if (!testo) return inizio(profilo);
  try {
    const s: Sosta = JSON.parse(testo);
    const { progresso, indice, scelte, banco, bis } = s;
    // Un bis riguarda il giro già premiato. Non può riaccreditare XP.
    if (progresso.fatti !== profilo.fatti - (bis ? 1 : 0) || progresso.fatti < 0 ||
        !Number.isInteger(progresso.difficolta) || progresso.difficolta < 0 || progresso.difficolta > 5 ||
        Math.abs(profilo.difficolta - progresso.difficolta) > (bis ? 1 : 0) ||
        ![0, 1, 2].includes(indice) || !Array.isArray(scelte) || scelte.length > 2 ||
        scelte.length < indice || scelte.length > indice + 1 ||
        !scelte.every(lato => lato === 'a' || lato === 'b')) return inizio(profilo);
    const giro = prepara(progresso);
    if (bis) {
      if (indice !== 2 ||
          !Array.isArray(bis.via) || bis.via.length !== giro.numeri.length - 1 ||
          riproduci(giro, bis.via).tessere[0]?.n !== giro.meta) return inizio(profilo);
    }
    if (indice < 2) return { progresso, indice, scelte, banco: { mosse: [] } };
    if ((banco.aiuto !== undefined && typeof banco.aiuto !== 'boolean') ||
        (banco.errore !== undefined && typeof banco.errore !== 'boolean')) return inizio(profilo);
    if (!Array.isArray(banco.mosse) || banco.mosse.length > giro.numeri.length - 2) return inizio(profilo);
    const { tessere } = riproduci(giro, banco.mosse);
    if (banco.indice !== undefined && (!Number.isInteger(banco.indice) || !tessere[banco.indice])) return inizio(profilo);
    if (banco.segno !== undefined && (!SEGNI.includes(banco.segno) || banco.indice === undefined)) return inizio(profilo);
    if (banco.avviso !== undefined && (typeof banco.avviso !== 'string' || banco.avviso.length > 100)) return inizio(profilo);
    return s;
  } catch {
    return inizio(profilo);
  }
}

export function salvaSosta(sosta?: Sosta) {
  const testo = sosta ? JSON.stringify(sosta) : null;
  if (testo) memoria.setItem(CHIAVE_SOSTA, testo);
  else memoria.removeItem(CHIAVE_SOSTA);
  return testo;
}
