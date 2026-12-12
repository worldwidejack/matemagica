import { suona } from '@/audio/sfx';
import type { GameId } from '@/engine/cartuccia';
import { GIOCHI, ORDINE_GIOCHI } from '@/games/registro';
import { useProfilo } from '@/profilo/store';
import { IconaGioco } from './kit';

import { Installa } from './Installa';
import { SfidaDelGiorno } from './SfidaDelGiorno';
import { Passero } from '@/citta/Attori';

/** La sala è libera. Il percorso e le storie restano progressivi. */
export function Palestra({ onGioca, onSfida, onDue }: {
  onGioca: (g: GameId) => void; onSfida: () => void; onDue?: () => void
}) {

  const record = useProfilo(p => p.record);
  const partite = useProfilo(p => p.partite);
  const giochi: GameId[] = [...ORDINE_GIOCHI, 'misto'];
  return <section className="galleria">
    <h2>Sala giochi</h2>
    <p>Scegli un rompicapo o gioca contro il tempo.</p>
    <ul className="locandine">
      {giochi.map(g=>{

        return <li key={g}>
          <button onClick={()=>{suona('tap'); onGioca(g)}}>
            <IconaGioco gioco={g} className="disegno"/>
            <strong>{GIOCHI[g].titolo}</strong>
            <small>{record[g]?'Record '+record[g]:GIOCHI[g].tipo==='arcade'?'A tempo':'Rompicapo'}</small>
          </button>
        </li>;
      })}
      {onDue && <li><button onClick={onDue}><span className="coppia"><Passero/><Passero verso={-1} tono={1}/></span><strong>Due strade</strong><small>In due</small></button></li>}
    </ul>
    <SfidaDelGiorno onGioca={onSfida}/>
    {partite>=3 && <div className="mt-6"><Installa discreta/></div>}
  </section>;
}
