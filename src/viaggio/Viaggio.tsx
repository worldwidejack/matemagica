import { useEffect, useRef, useState } from 'react';
import { Icona } from '@/ui/kit';
import { Suoni } from '@/ui/Suoni';
import { suona } from '@/audio/sfx';
import { SENTIERO, livelliTappa, type Livello } from '@/content/sentiero';
import { GIOCHI } from '@/games/registro';
import { useProfilo } from '@/profilo/store';
import { livelloCorrente } from '@/ui/progressi';
import type { Navigazione } from '@/navigazione';
import { Segno } from './Segno';
import { Mondo } from './Mondo';
import { titolo, invito } from './capitoli';

export function Azione({
  sopra,
  testo,
  livello,
  scegli,
}: {
  sopra: string;
  testo: string;
  livello?: number;
  scegli: () => void;
}) {
  return (
    <button className="vi-gioca" data-livello={livello} onClick={scegli}>
      <span>
        <small>{sopra}</small>
        <strong>{testo}</strong>
      </span>
      <i>
        <Icona nome="freccia" className="size-8" />
      </i>
    </button>
  );
}

export function Viaggio({ entra, nav }: { entra: (l: Livello) => void; nav: Navigazione }) {
  const stelle = useProfilo((p) => p.stelleLivelli);
  const qui = livelloCorrente(stelle);
  const attuale = SENTIERO[qui]!.tappa - 1;
  const [scelta, vai] = useState<number>();
  const indice = Math.min(scelta ?? qui, qui);
  const album = useRef<HTMLDialogElement>(null);
  const [indiceAperto, apri] = useState(false);
  useEffect(() => {
    const dialogo = album.current;
    if (!indiceAperto || !dialogo) return;
    dialogo.showModal();
    return () => dialogo.close();
  }, [indiceAperto]);
  const livello = SENTIERO[indice]!;
  const capitolo = livello.tappa;
  const pagina = capitolo - 1;
  const livelli = livelliTappa(capitolo);
  const fatti = livelli.filter((l) => stelle[l.id]).length;
  function sfoglia(delta: number) {
    suona('tap');
    const ultima = livelliTappa(capitolo + delta).at(-1);
    vai(!ultima || pagina + delta === attuale ? undefined : ultima.numero - 1);
  }
  return (
    <main className="vi">
      <div className="vi-corpo">
        <header className="vi-header">
          <button
            aria-label="Profilo e impostazioni"
            onClick={() => nav.apri({ tipo: 'scheda', scheda: 'profilo' })}
          >
            <Icona nome="persona" />
          </button>
          <span className="vi-logo">Matemagica</span>
          <Suoni />
        </header>
        <div className="vi-titolo">
          <button aria-label="Tappa precedente" disabled={!pagina} onClick={() => sfoglia(-1)}>
            <Icona nome="indietro" />
          </button>
          <button
            className="vi-sfoglia"
            aria-label="Livelli e stelle del capitolo"
            aria-haspopup="dialog"
            onClick={() => apri(true)}
          >
            <small>
              {pagina < 8 ? 'Capitolo ' + String(capitolo).padStart(2, '0') : 'Costellazione ' + (pagina - 7)}{' '}
              <b>✦</b> {fatti}/{livelli.length} prove <span aria-hidden>⌄</span>
            </small>
            <strong>{titolo(capitolo)}</strong>
          </button>
          <button aria-label="Tappa successiva" disabled={pagina >= attuale} onClick={() => sfoglia(1)}>
            <Icona nome="freccia" />
          </button>
        </div>
        <Mondo key={pagina} capitolo={capitolo} passi={fatti} entra={() => entra(livello)} />
        <div className="vi-bottom">
          <p className="vi-sub">{invito(capitolo, fatti)}</p>
          <Azione
            livello={livello.numero}
            sopra={(stelle[livello.id] ? 'Rigioca' : 'Gioca') + ' · Livello ' + livello.numero}
            testo={GIOCHI[livello.gioco].titolo}
            scegli={() => entra(livello)}
          />
          <nav className="vi-nav">
            <button onClick={() => nav.apri({ tipo: 'scheda', scheda: 'palestra' })}>
              <Icona nome="fulmine" />
              Giochi
            </button>
            <button onClick={() => nav.apri({ tipo: 'menu' })}>
              <Icona nome="bussola" />
              Modalità
            </button>
          </nav>
        </div>
        <dialog ref={album} aria-labelledby="vi-nome" onCancel={() => apri(false)} className="vi-album">
          <header className="vi-header">
            <h1 id="vi-nome">{titolo(capitolo)}</h1>
            <button aria-label="Chiudi" onClick={() => apri(false)}>
              <Icona nome="chiudi" />
            </button>
          </header>
          <ol>
            {livelli.map((l) => {
              const n = stelle[l.id] ?? 0;
              return (
                <li key={l.id}>
                  <button
                    disabled={l.numero > qui + 1}
                    onClick={() => {
                      apri(false);
                      entra(l);
                    }}
                  >
                    <Segno gioco={l.gioco} />
                    <span>
                      <small>Livello {l.numero}</small>
                      {GIOCHI[l.gioco].titolo}
                    </span>
                    {n ? (
                      <span aria-label={n + ' stelle'} className="vi-vinte">
                        {'★'.repeat(n)}
                      </span>
                    ) : l.numero === qui + 1 ? (
                      <Icona nome="freccia" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>
          <button className="vi-carte" onClick={() => nav.apri({ tipo: 'scheda', scheda: 'collezione' })}>
            <Icona nome="carte" />
            Le tue carte
          </button>
          {pagina < attuale && (
            <button
              className="vi-carte"
              onClick={() => {
                apri(false);
                vai(undefined);
              }}
            >
              Torna al livello {qui + 1}
            </button>
          )}
        </dialog>
      </div>
    </main>
  );
}
