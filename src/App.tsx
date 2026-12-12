import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react';
import { setMutoAudio, setVibrazioneAudio } from '@/audio/sfx';
import { useProfilo } from '@/profilo/store';
import { useAvvisoMemoria } from '@/profilo/memoria';
import { useNavigazione } from './navigazione';
import { DoppioCentro, Menu } from './notturno/DoppioCentro';
import './notturno/notturno.css';

const Classici = lazy(() => import('./Classici'));

// Una scheda già aperta può chiedere un modulo della vecchia versione
// dopo un aggiornamento. Il tavolo resta raggiungibile anche in questo caso.
class ErroreScena extends Component<{ children: ReactNode }> {
  state = { errore: false };
  static getDerivedStateFromError() {
    return { errore: true };
  }
  render() {
    return this.state.errore ? (
      <main className="nt-attesa">
        <p>Non riesco ad aprire il gioco.</p>
        <button onClick={() => location.reload()}>Riprova</button>
        <a href="/">Torna a Matemagica</a>
      </main>
    ) : (
      this.props.children
    );
  }
}
function Avviso() {
  const avviso = useAvvisoMemoria();
  return (
    avviso && (
      <aside role="status" className="nt-avviso">
        {avviso}
      </aside>
    )
  );
}
export default function App() {
  const nav = useNavigazione();
  const { cima } = nav;
  const muto = useProfilo((p) => p.muto);
  const vibrazione = useProfilo((p) => p.vibrazione);
  useEffect(() => setMutoAudio(muto), [muto]);
  useEffect(() => setVibrazioneAudio(vibrazione), [vibrazione]);

  return (
    <>
      <ErroreScena key={cima.tipo}>
        {cima.tipo === 'oggi' || cima.tipo === 'libero' ? (
          <DoppioCentro
            key={cima.tipo === 'oggi' ? (cima.data ?? 'oggi') : 'libero'}
            nav={nav}
            data={cima.tipo === 'oggi' ? cima.data : undefined}
            libero={cima.tipo === 'libero'}
          />
        ) : cima.tipo === 'menu' ? (
          <Menu nav={nav} />
        ) : (
          <Suspense
            fallback={
              <div className="nt-attesa" role="status">
                Apro il gioco…
              </div>
            }
          >
            <Classici cima={cima} nav={nav} />
          </Suspense>
        )}
      </ErroreScena>
      <Avviso />
    </>
  );
}
