import { memoria } from '../profilo/memoria.ts';

export const CHIAVE_ACCORDO = 'matemagica-accordo-v1';
// Le sette luci di L1 seguono l'ordine della soluzione, 3 + 4 o 4 + 3.
// Senza questa nota (profilo precedente) il ponte resta comunque suonabile.
export function salvaAccordo(primo: number) {
  if (primo === 3 || primo === 4) memoria.setItem(CHIAVE_ACCORDO, String(primo));
}
export function primoAccordo() {
  return memoria.getItem(CHIAVE_ACCORDO) === '4' ? 4 : 3;
}
