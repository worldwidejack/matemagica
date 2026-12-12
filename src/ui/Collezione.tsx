import { suona } from '@/audio/sfx';
import { STORIE } from '@/content/storie';
import { STELLE } from '@/content/stelle';
import { useProfilo } from '@/profilo/store';
import { Icona } from './kit';
import { livelloDiStoria } from './progressi';

/** Una cartolina da ogni tappa. Quando si raggiunge la fine si apre anche l'album delle stelle. */
export function Collezione({ onCarta }: { onCarta: (id: string) => void }) {
  const carte = useProfilo((p) => p.carte);
  const oltre = useProfilo(p => !!p.stelleLivelli.L40);
  const raccolta = oltre ? [...STORIE, ...STELLE] : STORIE;
  return (
    <div className="cielo-stellato min-h-full px-4 pt-4 pb-28">
      <h2 className="text-4xl font-semibold text-panna-50">Le tue carte</h2>
      <p className="mt-1 text-panna-100/85">
        {carte.length} di {raccolta.length} · Una storia ogni cinque livelli.
      </p>
      <ul className="mt-5 grid grid-cols-2 gap-3">
        {raccolta.map((s, i) => {
          const presa = carte.includes(s.id);
          const numero = livelloDiStoria(s.id)?.numero;
          return (
            <li key={s.id}>
              <button
                disabled={!presa}
                onClick={() => { suona('tap'); onCarta(s.id); }}
                className={'cartolina ' + (presa ? 'aperta' : '')}
                style={{ backgroundImage: 'url(/paese/p' + (i % 8 + 1) + '.webp)' }}
              >
                <span className="numero-carta">{i < 8 ? 'Tappa ' + (i + 1) : 'Stelle ' + (i - 7)}</span>
                {presa ? <span className="text-4xl">{s.emoji}</span> : <Icona nome="lucchetto" className="size-7" />}
                <span className="titolo font-bold">{presa ? s.carta : 'Livello ' + numero}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
