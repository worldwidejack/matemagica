import { useSyncExternalStore } from 'react';
import type { PersistStorage, StateStorage, StorageValue } from 'zustand/middleware';

// Solo le scritture fallite restano nella scheda. Se la prima lettura
// fallisce non rischiamo di coprire un profilo che non abbiamo visto.
const inAttesa = new Map<string, string | null>();
const illeggibili = new Set<string>();
const ascoltatori = new Set<() => void>();
let messaggio: string | null = null;

export function avvisoMemoria(): string | null {
  if (illeggibili.size || inAttesa.size) return 'Alcuni progressi restano solo in questa scheda.';
  return messaggio;
}

function aggiorna() {
  // Una lettura può avvenire mentre React sta creando una schermata.
  queueMicrotask(() => ascoltatori.forEach((f) => f()));
}

function ascolta(f: () => void) {
  ascoltatori.add(f);
  return () => { ascoltatori.delete(f); };
}

export function useAvvisoMemoria() {
  return useSyncExternalStore(ascolta, avvisoMemoria, avvisoMemoria);
}

function scrivi(chiave: string, valore: string | null): boolean {
  if (!illeggibili.has(chiave)) {
    try {
      if (valore === null) localStorage.removeItem(chiave);
      else localStorage.setItem(chiave, valore);
      if (inAttesa.delete(chiave)) aggiorna();
      return true;
    } catch { /* Quota o permessi. La prossima modifica riproverà. */ }
  }
  inAttesa.set(chiave, valore);
  aggiorna();
  return false;
}

export const memoria = {
  getItem(chiave: string) {
    if (inAttesa.has(chiave)) return inAttesa.get(chiave) ?? null;
    try {
      return localStorage.getItem(chiave);
    } catch {
      if (!illeggibili.has(chiave)) {
        illeggibili.add(chiave);
        aggiorna();
      }
      return null;
    }
  },
  setItem: (chiave: string, valore: string) => scrivi(chiave, valore),
  removeItem: (chiave: string) => scrivi(chiave, null),
} satisfies StateStorage<boolean>;

function decodifica(testo: string | null): StorageValue<unknown> | null {
  if (!testo) return null;
  try {
    const dati = JSON.parse(testo);
    if (!dati?.state || typeof dati.state !== 'object' || Array.isArray(dati.state)) return null;
    const versione: unknown = dati.version ?? 0;
    if (typeof versione !== 'number' || !Number.isSafeInteger(versione) || versione < 0) return null;
    return { state: dati.state, version: versione };
  } catch {
    return null;
  }
}

/** Il profilo ha una sola copia locale. Partite e altre chiavi restano semplici stringhe. */
export function archivioProfilo(versione: number): PersistStorage<unknown> {
  let solaLettura = false;
  return {
    getItem(chiave) {
      const testo = memoria.getItem(chiave);
      if (testo === null) return null;
      let dati = decodifica(testo);
      if (!dati) {
        dati = decodifica(memoria.getItem(chiave + '-copia'));
        if (dati) {
          messaggio = 'Profilo recuperato dalla copia locale.';
        } else {
          // Prima di ricominciare conserviamo il contenuto originale per un eventuale recupero.
          solaLettura = !memoria.setItem(chiave + '-danneggiato', testo);
          messaggio = 'Profilo illeggibile. Abbiamo conservato i dati originali.';
        }
        aggiorna();
      }
      if (dati && (dati.version ?? 0) > versione) {
        // Una scheda ancora aperta con codice vecchio non deve fare un downgrade.
        solaLettura = true;
        messaggio = 'Aggiorna la pagina per salvare nel profilo più recente.';
        aggiorna();
        return { ...dati, version: versione };
      }
      return dati;
    },
    setItem(chiave, valore) {
      if (solaLettura) return;
      const testo = JSON.stringify(valore);
      if (!memoria.setItem(chiave, testo)) return;
      // Una copia facoltativa non deve mai sottrarre la precedenza al salvataggio.
      try { localStorage.setItem(chiave + '-copia', testo); } catch { /* Spazio esaurito. */ }
    },
    removeItem(chiave) {
      memoria.removeItem(chiave);
      memoria.removeItem(chiave + '-copia');
      memoria.removeItem(chiave + '-danneggiato');
    },
  };
}
