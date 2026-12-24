import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { SENTIERO } from './content/sentiero';

const Prove = import.meta.env.DEV ? lazy(async () => ({default:(await import('./dev/Prove.tsx')).Prove})) : null;
import { Attrezzi } from './ui/Attrezzi.tsx';
import { useProfilo } from './profilo/store';

const root = document.getElementById('root');
// Solo in sviluppo: ?prova=risultato apre le schermate di prova (src/dev).
const prova = import.meta.env.DEV ? new URLSearchParams(location.search).get('prova') : null;
// ?cammino=L4 (per provare la sequenza del paese): segna fatti i livelli fino al 4 e rivede fiore, gatto e nebbia.
const cammino = new URLSearchParams(location.search).get('cammino');
const nLiv = Number(cammino?.replace(/\D/g, ''));
if (import.meta.env.DEV && cammino && nLiv > 0 && nLiv <= SENTIERO.length) {
  const st = useProfilo.getState();
  const stelleLivelli = { ...st.stelleLivelli };
  for (const { id } of SENTIERO.slice(0, nLiv)) stelleLivelli[id] ||= 2;
  useProfilo.setState({ stelleLivelli, benvenuto: { ...st.benvenuto, fatto: true } });
}
if (!root) throw new Error('#root non trovato');

createRoot(root).render(
  <StrictMode>
    {Prove && prova ? (
      <Suspense><Prove quale={prova} /></Suspense>
    ) : (
      <>
        <App />
        {/* Da capo / Salta livello: solo per le prove, con ?dev nel link. */}
        {import.meta.env.DEV && <Attrezzi />}
      </>
    )}
  </StrictMode>,
);

// Funziona anche offline, una volta installato (solo in produzione: in sviluppo darebbe fastidio).
if (import.meta.env.PROD && location.hostname !== 'appassets.androidplatform.net' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((registro) => {
      // Una versione precedente può essere ferma in attesa di altre schede.
      if (registro.waiting && !registro.installing) return registro.update();
    }).catch(() => {});
  });
}
