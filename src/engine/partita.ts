import type { Limiti, Stelle } from './regole';
import type { RiepilogoPartita } from '@/profilo/store';

/** Cosa consegna un motore (arcade o rompicapo) a fine partita. */
export type FinePartita = {
  punteggio: number;
  stelle: Stelle;
  bravuraDopo: number;
  /** Due o tre numeri da mostrare nel risultato (es. "Giuste 18/20"). */
  dati: { etichetta: string; valore: string }[];
  /** Per le missioni del giorno. */
  comboMax?: number;
  puliti?: number;
  /** Per statistiche e medaglie. */
  giuste?: number;
  risolti?: number;
};

export type PlayProps = {
  /** Quesiti di questa partita, se il livello li vuole più corti (debutto di un gioco). */
  quesiti?: number;
  /** Incontri precedenti, per il margine di apprendimento. */
  precedenti?: number;
  bravura: number;
  record: number;
  /** Fascia di difficoltà del livello del sentiero; assente in Palestra. */
  limiti?: Limiti;
  /** Indice (da 0) del livello nel sentiero: i giochi fluidi ci disegnano sopra quel pezzo di paese. */
  luogo?: number;
  /** Riga sopra il titolo, es. "Livello 7". */
  etichetta?: string;
  /** In Palestra il pulsante principale è "Ancora una!", nel sentiero "Continua". */
  inPalestra?: boolean;
  /** Chi monta il motore salva la partita e restituisce il riepilogo da mostrare. */
  onFine: (f: FinePartita) => RiepilogoPartita;
  /**
   * Seme fisso dei quesiti (sfida del giorno): stessi quesiti per tutti.
   * Assente = quesiti a caso.
   */
  seme?: number;
  /** Testo da condividere a fine partita (es. la sfida del giorno). */
  condividi?: (f: FinePartita) => string;
  /** `dopo` è true se si esce dalla schermata di risultato (partita finita). */
  onEsci: (dopo: boolean) => void;
};

export const SCOSSA: Keyframe[] = [
  { transform: 'translateX(0)' },
  { transform: 'translateX(-9px)' },
  { transform: 'translateX(8px)' },
  { transform: 'translateX(-5px)' },
  { transform: 'translateX(3px)' },
  { transform: 'translateX(0)' },
];
