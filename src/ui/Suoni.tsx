import { useProfilo } from '@/profilo/store';
import { Icona } from './kit';

export function Suoni() {
  const muto = useProfilo(p => p.muto);
  const setMuto = useProfilo(p => p.setMuto);
  return (
    <button onClick={() => setMuto(!muto)} className="grid size-11 shrink-0 place-items-center" aria-label={muto ? 'Attiva i suoni' : 'Togli i suoni'}>
      <Icona nome={muto ? 'muto' : 'suono'} />
    </button>
  );
}
