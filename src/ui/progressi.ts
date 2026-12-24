import type { Stelle } from '@/engine/regole';
import { SENTIERO, type Livello } from '../content/sentiero.ts';

/**
 * Regole di sblocco, calcolate dal profilo (niente stato in più da salvare):
 * un livello si apre quando il precedente ha almeno una stella.
 */
export function livelloAperto(i: number, stelle: Record<string, Stelle>): boolean {
  if (i === 0) return true;
  const prec = SENTIERO[i - 1];
  return prec !== undefined && (stelle[prec.id] ?? 0) > 0;
}

/** Indice del primo livello aperto e senza stelle: è "dove sei arrivato". */
export function livelloCorrente(stelle: Record<string, Stelle>): number {
  const i = SENTIERO.findIndex((l) => (stelle[l.id] ?? 0) === 0);
  return i < 0 ? SENTIERO.length - 1 : i;
}

export function livelloDiStoria(id: string): Livello | undefined {
  return SENTIERO.find((l) => l.storia === id);
}
