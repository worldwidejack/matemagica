import { suona } from '@/audio/sfx';
import { STORIE } from '@/content/storie';
import { STELLE } from '@/content/stelle';
import { useProfilo } from '@/profilo/store';
import { Sigillo } from '@/viaggio/Segno';
import { livelloDiStoria } from './progressi';

/** Una cartolina da ogni tappa. Quando si raggiunge la fine si apre anche l'album delle stelle. */
export function Collezione({ onCarta }: { onCarta: (id: string) => void }) {
  const carte = useProfilo((p) => p.carte);
  const oltre = useProfilo((p) => !!p.stelleLivelli.L40);
  const raccolta = oltre ? [...STORIE, ...STELLE] : STORIE;
  return (
    <div className="vi-sala">
      <h2>Le tue carte</h2>
      <p className="mt-1 text-panna-100/85">
        {carte.length} di {raccolta.length} · Una storia ogni cinque livelli.
      </p>
      <ul className="vi-giochi vi-album">
        {raccolta.map((s, i) => {
          const presa = carte.includes(s.id);
          const numero = livelloDiStoria(s.id)?.numero;
          return (
            <li key={s.id}>
              <button
                disabled={!presa}
                onClick={() => {
                  suona('tap');
                  onCarta(s.id);
                }}
              >
                {presa ? (
                  <Sigillo i={i} />
                ) : (
                  <span aria-hidden className="vi-dorso">
                    <i>{String(i + 1).padStart(2, '0')}</i>
                  </span>
                )}
                <strong>{s.carta}</strong>
                <small>{presa ? 'Leggi la storia' : <>Livello {numero}</>}</small>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
