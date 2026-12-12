import { suona } from '@/audio/sfx';
import type { GameId } from '@/engine/cartuccia';
import { GIOCHI, GIOCHI_DEL_MISTO, ORDINE_GIOCHI } from '@/games/registro';
import { useProfilo } from '@/profilo/store';
import { Icona, IconaGioco } from './kit';
import { giocoSbloccato, primoLivelloDi } from './progressi';
import { Installa } from './Installa';
import { SfidaDelGiorno } from './SfidaDelGiorno';
import { Passero } from '@/citta/Attori';

/** Nella sala giochi le cartucce si aprono man mano che le si incontra in viaggio. */
export function Palestra({ onGioca, onSfida, onDue }: {
  onGioca: (g: GameId) => void; onSfida: () => void; onDue?: () => void
}) {
  const stelle = useProfilo(p => p.stelleLivelli);
  const record = useProfilo(p => p.record);
  const partite = useProfilo(p => p.partite);
  const classico = (g:GameId) => g === 'bersaglio' || g === 'piu-grande' || giocoSbloccato(g, stelle);
  const misto = GIOCHI_DEL_MISTO.filter(classico).length >= 2;
  const giochi: GameId[] = [...ORDINE_GIOCHI, 'misto'];
  const disponibili = (g:GameId) => g === 'misto' ? misto : classico(g);
  giochi.sort((a,b) => Number(disponibili(b))-Number(disponibili(a)) ||
    (primoLivelloDi(a)?.numero??4)-(primoLivelloDi(b)?.numero??4));
  return <section className="galleria">
    <h2>Sala giochi</h2>
    <p>Scegli un gioco e allenati quanto vuoi.</p>
    <ul className="locandine">
      {giochi.map(g=>{
        const aperto=disponibili(g);
        return <li key={g}>
          <button disabled={!aperto} onClick={()=>{suona('tap'); onGioca(g)}}>
            <IconaGioco gioco={g} className="disegno"/>
            <strong>{GIOCHI[g].titolo}</strong>
            <small>{aperto ? (record[g]?'Record '+record[g]:GIOCHI[g].tipo==='arcade'?'A tempo':'Rompicapo') :
              <><Icona nome="lucchetto" className="size-3.5"/>{g==='misto'?'2 giochi a tempo':'Livello '+primoLivelloDi(g)?.numero}</>}</small>
          </button>
        </li>;
      })}
      {onDue && <li><button onClick={onDue}><span className="coppia"><Passero/><Passero verso={-1} tono={1}/></span><strong>Due strade</strong><small>In due</small></button></li>}
    </ul>
    <SfidaDelGiorno onGioca={onSfida}/>
    {partite>=3 && <div className="mt-6"><Installa discreta/></div>}
  </section>;
}
