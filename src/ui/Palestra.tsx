import { useRef } from 'react';
import { suona } from '@/audio/sfx';
import type { GameId } from '@/engine/cartuccia';
import { GIOCHI, ORDINE_GIOCHI } from '@/games/registro';
import { useProfilo } from '@/profilo/store';
import { Segno } from '@/viaggio/Segno';
import { Installa } from './Installa';
import { SfidaDelGiorno } from './SfidaDelGiorno';
import '@/viaggio/sala.css';

/** La sala è libera. Il percorso e le storie restano progressivi. */
export function Palestra({
  onGioca,
  onSfida,
  onDue,
}: {
  onGioca: (g: GameId) => void;
  onSfida: () => void;
  onDue?: () => void;
}) {
  const sfida = useRef<HTMLDivElement>(null);
  const record = useProfilo((p) => p.record);
  const partite = useProfilo((p) => p.partite);
  const giochi: GameId[] = [...ORDINE_GIOCHI, 'misto'];
  return (
    <section className="vi-sala">
      <h2>Sala giochi</h2>
      <ul className="vi-giochi">
        {giochi.map((g) => (
          <li key={g}>
            <button
              onClick={() => {
                suona('tap');
                onGioca(g);
              }}
            >
              <Segno gioco={g} />
              <strong>{GIOCHI[g].titolo}</strong>
              <small>{record[g] ? 'Record ' + record[g] : GIOCHI[g].tipo === 'arcade' ? 'A tempo' : 'Rompicapo'}</small>
            </button>
          </li>
        ))}
        {onDue && (
          <li>
            <button onClick={onDue}>
              <Segno gioco="due" />
              <strong>Due strade</strong>
              <small>In due</small>
            </button>
          </li>
        )}
        <li>
          <button
            onClick={() => {
              suona('tap');
              sfida.current?.scrollIntoView({ block: 'center' });
              sfida.current?.querySelector('button')?.focus({ preventScroll: true });
            }}
          >
            <svg className="vi-segno" viewBox="0 0 88 72" aria-hidden>
              <circle cx="44" cy="36" r="31" fill="var(--vi-fire)" />
              <path d="M37 9 Q38 36 62 37 Q39 38 37 61 Q36 38 13 37 Q35 35 37 9" fill="var(--vi-milk)" />
              <path d="M60 11 Q61 22 73 23 Q61 24 60 35 Q59 24 47 23 Q59 22 60 11" fill="var(--vi-ink)" />
            </svg>
            <strong>Sfida del giorno</strong>
            <small>Scoprila</small>
          </button>
        </li>
      </ul>
      <div ref={sfida}>
        <SfidaDelGiorno onGioca={onSfida} />
      </div>
      {partite >= 3 && (
        <div className="mt-6">
          <Installa discreta />
        </div>
      )}
    </section>
  );
}
