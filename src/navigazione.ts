import { useCallback, useEffect, useState } from 'react';
import { SENTIERO } from '@/content/sentiero';
import type { GameId } from '@/engine/cartuccia';

export type Scheda = 'sentiero' | 'palestra' | 'collezione' | 'profilo';

export type Schermata =
  | { tipo: 'giro' }
  | { tipo: 'due' }
  | { tipo: 'mappa' }
  | { tipo: 'concerto'; avvio: 'mappa' | 'gioca' | 'cometa' }
  | { tipo: 'scheda'; scheda: Scheda }
  | { tipo: 'spiegazione'; gioco: GameId; poi: Schermata }
  | { tipo: 'partita'; gioco: GameId; livello?: string; sfida?: string; salto?: number }
  | { tipo: 'storia'; id: string; nuova: boolean };

export type Classica = Schermata;
export type Pagina = Classica | { tipo: 'oggi'; data?: string } | { tipo: 'libero' } | { tipo: 'menu' };
export type Navigazione = ReturnType<typeof useNavigazione>;

const casa: Pagina = { tipo: 'mappa' };

// Prima della mappa 'oggi' era la radice della cronologia. Nelle schede
// già aperte sostituiamo solo quella voce, conservando inviti e archivio.
function paginaCorrente(): Pagina {
  const stato = history.state;
  if (stato?.profondita === 0 && stato.mm2?.tipo === 'oggi' && !stato.mm2.data) return casa;
  // Una scheda già aperta sul vecchio L44 torna al punto raggiunto del viaggio.
  const pagina: Pagina | undefined = stato?.mm2;
  const partita = pagina?.tipo === 'spiegazione' ? pagina.poi : pagina;
  if (partita?.tipo === 'partita' && partita.livello) {
    const l = SENTIERO.find((x) => x.id === partita.livello);
    return l ? { ...partita, gioco: l.gioco } : casa;
  }
  return pagina ?? daLink();
}

export const dataValida = (data: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const d = new Date(data + 'T12:00:00Z');
  return Number.isFinite(+d) && d.toISOString().startsWith(data);
};

function daLink(): Pagina {
  const q = new URLSearchParams(location.search);
  if (import.meta.env.DEV && (q.has('paese') || q.has('isole'))) return { tipo: 'scheda', scheda: 'sentiero' };
  if (q.get('due') === '22') return { tipo: 'due' };
  const data = q.get('data');
  if (data && dataValida(data)) return { tipo: 'oggi', data };
  switch (q.get('gioco')) {
    case 'giro':
      return { tipo: 'giro' };
    case 'libero':
      return { tipo: 'libero' };
    case 'cometa':
      return { tipo: 'concerto', avvio: 'cometa' };
    default:
      return casa;
  }
}

// Ogni voce porta con sé lo schermo. Indietro, Avanti e riapertura di una
// pagina non dipendono da una pila React che si perde al refresh.
export function useNavigazione() {
  const [cima, setCima] = useState<Pagina>(paginaCorrente);
  useEffect(() => {
    if (!history.state?.mm2) {
      // Per un invito diretto costruiamo anche l'uscita verso la mappa.
      const link = location.href;
      const diretto = cima.tipo !== 'mappa';
      if (diretto) {
        history.replaceState({ mm2: casa, profondita: 0 }, '', location.pathname);
        history.pushState({ mm2: cima, profondita: 1 }, '', link);
      } else history.replaceState({ mm2: cima, profondita: 0 }, '');
    }
    function torna() {
      setCima(paginaCorrente());
      window.scrollTo(0, 0);
    }
    window.addEventListener('popstate', torna);
    return () => window.removeEventListener('popstate', torna);
  }, [cima]);
  const apri = useCallback((s: Pagina) => {
    history.pushState({ mm2: s, profondita: (history.state?.profondita ?? 0) + 1 }, '', location.pathname);
    setCima(s);
    window.scrollTo(0, 0);
  }, []);
  const sostituisci = useCallback((s: Pagina) => {
    history.replaceState(
      { mm2: s, profondita: history.state?.profondita ?? 0 },
      '',
      // Il contenitore Android accetta la condivisione soltanto dalla sua pagina locale.
      location.pathname +
        (s.tipo === 'oggi' && s.data && location.hostname !== 'appassets.androidplatform.net'
          ? '?data=' + s.data
          : ''),
    );
    setCima(s);
    window.scrollTo(0, 0);
  }, []);
  const inizio = useCallback(() => {
    const passi = history.state?.profondita;
    if (passi > 0) history.go(-passi);
    else sostituisci(casa);
  }, [sostituisci]);
  const chiudi = useCallback(() => history.back(), []);
  return { cima, apri, chiudi, sostituisci, inizio };
}
