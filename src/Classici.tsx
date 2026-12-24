import { lazy, Suspense, useCallback, useState } from 'react';

import { suona } from '@/audio/sfx';
import type { GameId } from '@/engine/cartuccia';
import type { FinePartita } from '@/engine/partita';
import { PARTITA, ROMPICAPO } from '@/engine/regole';
import { versoTappa } from '@/content/isole';
import { SENTIERO, type Livello } from '@/content/sentiero';
import { GIOCHI } from '@/games/registro';
import { useProfilo } from '@/profilo/store';
import { Collezione } from '@/ui/Collezione';
import { Intestazione } from '@/ui/Intestazione';
import { DueStrade } from '@/due/DueStrade';
import { Icona } from '@/ui/kit';
import { Palestra } from '@/ui/Palestra';
import { SpiegazioneSchermo, StoriaSchermo } from '@/ui/Schede';
import { PartitaGiro } from '@/giro/PartitaGiro';
import { Concerto } from '@/concerto/Concerto';
import { Viaggio } from '@/viaggio/Viaggio';
import '@/viaggio/prove.css';
import '@/citta/scena.css';
import { Profilo } from '@/ui/Profilo';
import { testoSfida } from '@/ui/SfidaDelGiorno';
import { giornoLocale } from '@/profilo/progressione';
import { sfidaDel } from '@/profilo/sfida';

import type { Classica, Navigazione, Scheda, Schermata } from './navigazione';

// Gli studi storici e i loro atlanti di animazione vivono solo in sviluppo.
const Sentiero = import.meta.env.DEV
  ? lazy(() => import('@/ui/Sentiero').then((m) => ({ default: m.Sentiero })))
  : null;
const SentieroPaese = import.meta.env.DEV
  ? lazy(() => import('@/ui/SentieroPaese').then((m) => ({ default: m.SentieroPaese })))
  : null;
const StratoScoppi = import.meta.env.DEV
  ? lazy(() => import('@/anim/scoppi').then((m) => ({ default: m.StratoScoppi })))
  : null;

/** Tutte le schermate stanno nella colonna di un telefono, anche su tablet e computer. */
function Colonna({ children, piena }: { children: React.ReactNode; piena?: boolean }) {
  return (
    <div className={'mx-auto grid min-h-full max-w-md grid-cols-[minmax(0,1fr)]' + (piena ? '' : ' cornice')}>
      {children}
    </div>
  );
}

export default function Classici({ nav, cima }: { nav: Navigazione; cima: Classica }) {
  return (
    <>
      <Schermo nav={nav} cima={cima} />
      {StratoScoppi && (
        <Suspense fallback={null}>
          <StratoScoppi />
        </Suspense>
      )}
    </>
  );
}
function Schermo({ nav, cima }: { nav: Navigazione; cima: Classica }) {
  const viste = useProfilo((p) => p.spiegazioniViste);
  const segnaSpiegazione = useProfilo((p) => p.segnaSpiegazione);
  const benvenuto = useProfilo((p) => p.benvenuto);
  const completaBenvenuto = useProfilo((p) => p.completaBenvenuto);
  // Il livello che ha appena preso la prima stella: la mappa lo racconta (salto o scoperta)
  // quando ci torni, poi si dimentica. È navigazione, non profilo: niente migrazione.
  const [appenaFatto, setAppenaFatto] = useState<string>();

  /** Prima partita a un gioco: prima la spiegazione. */
  const gioca = (gioco: GameId, livello?: string, sfida?: string) => {
    const partita: Schermata = { tipo: 'partita', gioco, livello, sfida };
    // I giochi fluidi si spiegano giocando (il gesto lo dice l'oggetto stesso).
    nav.apri(
      viste.includes(gioco) || GIOCHI[gioco].fluido ? partita : { tipo: 'spiegazione', gioco, poi: partita },
    );
  };
  /** Il test per saltare a una tappa: un Lampo misto alla difficoltà di quella tappa. */
  const giocaSalto = (tappa: number) => nav.apri({ tipo: 'partita', gioco: 'misto', salto: tappa });
  const giocaSfida = () => {
    const oggi = giornoLocale(new Date());
    gioca(useProfilo.getState().sfide[oggi]?.gioco ?? sfidaDel(oggi).gioco, undefined, oggi);
  };

  if (cima.tipo === 'giro')
    return (
      <Colonna piena>
        <PartitaGiro esci={nav.chiudi} />
      </Colonna>
    );
  if (cima.tipo === 'due')
    return (
      <Colonna piena>
        <DueStrade onEsci={nav.chiudi} />
      </Colonna>
    );

  const entra = (l: Livello) => {
    if (!benvenuto.fatto) completaBenvenuto(benvenuto.motivo ?? '', benvenuto.obiettivo);
    suona('tap');
    gioca(l.gioco, l.id);
  };
  if (cima.tipo === 'concerto')
    return (
      <Colonna piena>
        <Concerto avvio={cima.avvio} esci={nav.chiudi} />
      </Colonna>
    );
  if (cima.tipo === 'mappa')
    return (
      <Colonna piena>
        <Viaggio entra={entra} nav={nav} />
      </Colonna>
    );
  if (cima.tipo === 'spiegazione') {
    return (
      <Colonna>
        <SpiegazioneSchermo
          gioco={cima.gioco}
          onAvanti={() => {
            segnaSpiegazione(cima.gioco);
            nav.sostituisci(cima.poi);
          }}
        />
      </Colonna>
    );
  }

  if (cima.tipo === 'partita') {
    return (
      <Colonna piena>
        <Partita
          key={`${cima.gioco}-${cima.livello ?? cima.sfida ?? cima.salto ?? 'palestra'}`}
          gioco={cima.gioco}
          livello={SENTIERO.find((l) => l.id === cima.livello)}
          sfida={cima.sfida}
          salto={cima.salto}
          onPrimaStella={setAppenaFatto}
          onEsci={(continua) => {
            const i = SENTIERO.findIndex((l) => l.id === cima.livello);
            const l = SENTIERO[i + 1];
            // La vittoria è già la scena trasformata. Entro nella prova successiva
            // con un tocco oppure, al confine tra due capitoli, attraverso il varco.
            if (
              !continua ||
              i < 0 ||
              (i + 1) % 5 === 0 ||
              !l ||
              !useProfilo.getState().stelleLivelli[cima.livello!]
            ) {
              nav.chiudi();
              return;
            }
            const partita: Schermata = { tipo: 'partita', gioco: l.gioco, livello: l.id };
            nav.sostituisci(
              viste.includes(l.gioco) || GIOCHI[l.gioco].fluido
                ? partita
                : { tipo: 'spiegazione', gioco: l.gioco, poi: partita },
            );
          }}
        />
      </Colonna>
    );
  }

  if (cima.tipo === 'storia') {
    return (
      <Colonna>
        <StoriaSchermo id={cima.id} nuova={cima.nuova} onAvanti={nav.chiudi} />
      </Colonna>
    );
  }

  return (
    <div className="foyer mx-auto min-h-full max-w-md">
      <Intestazione onSfida={giocaSfida} />
      <Suspense fallback={null}>
        {SentieroPaese &&
          cima.scheda === 'sentiero' &&
          !new URLSearchParams(window.location.search).has('isole') && (
            <SentieroPaese
              onLivello={(l) => gioca(l.gioco, l.id)}
              onSfida={giocaSfida}
              onDue={() => nav.apri({ tipo: 'due' })}
              onStoria={(id) => nav.apri({ tipo: 'storia', id, nuova: true })}
              appenaFatto={appenaFatto}
              onVisto={() => setAppenaFatto(undefined)}
            />
          )}
        {Sentiero &&
          cima.scheda === 'sentiero' &&
          new URLSearchParams(window.location.search).has('isole') && (
            <Sentiero
              onLivello={(l) => gioca(l.gioco, l.id)}
              onSfida={giocaSfida}
              onSalto={giocaSalto}
              appenaFatto={appenaFatto}
              onVisto={() => setAppenaFatto(undefined)}
            />
          )}
      </Suspense>
      {cima.scheda === 'palestra' && (
        <Palestra onDue={() => nav.apri({ tipo: 'due' })} onGioca={(g) => gioca(g)} onSfida={giocaSfida} />
      )}
      {cima.scheda === 'collezione' && (
        <Collezione onCarta={(id) => nav.apri({ tipo: 'storia', id, nuova: false })} />
      )}
      {cima.scheda === 'profilo' && <Profilo />}
      <Schede
        attiva={cima.scheda}
        onScheda={(s) => {
          if (cima.scheda !== 'sentiero') {
            if (s === 'sentiero') nav.inizio();
            else nav.sostituisci({ tipo: 'scheda', scheda: s });
          } else nav.apri({ tipo: 'scheda', scheda: s });
        }}
      />
    </div>
  );
}

function Schede({ attiva, onScheda }: { attiva: Scheda; onScheda: (s: Scheda) => void }) {
  const voci: { s: Scheda; icona: 'mappa' | 'fulmine' | 'carte' | 'persona'; nome: string }[] = [
    { s: 'sentiero', icona: 'mappa', nome: 'Inizio' },
    { s: 'palestra', icona: 'fulmine', nome: 'Giochi' },
    { s: 'collezione', icona: 'carte', nome: 'Carte' },
    { s: 'profilo', icona: 'persona', nome: 'Profilo' },
  ];
  return (
    <nav className="menu-gioco fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md">
        {voci.map((v) => {
          const on = v.s === attiva;
          return (
            <button
              key={v.s}
              onClick={() => {
                if (!on) suona('tap');
                onScheda(v.s);
              }}
              className={`flex flex-1 flex-col items-center gap-0.5 pt-2.5 pb-2 text-xs ${on ? 'font-extrabold text-oro-400' : 'font-bold text-panna-100/80'}`}
              aria-current={on ? 'page' : undefined}
            >
              <Icona nome={v.icona} className={`h-7 w-7 ${on ? 'fill-oro-400/20' : ''}`} />
              {v.nome}
              <span className={`mt-0.5 h-0.5 w-6 rounded-full ${on ? 'bg-oro-400' : 'bg-transparent'}`} />
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Partita({
  gioco,
  livello,
  sfida,
  salto,
  onPrimaStella,
  onEsci,
}: {
  gioco: GameId;
  livello?: Livello;
  /** La data della sfida del giorno, se è la sfida. */
  sfida?: string;
  /** La tappa a cui si vuole saltare, se è il test di salto. */
  salto?: number;
  /** Il livello del sentiero ha appena preso la sua prima stella. */
  onPrimaStella: (livello: string) => void;
  onEsci: (dopo: boolean) => void;
}) {
  const saltaATappa = useProfilo((p) => p.saltaATappa);
  const bravura = useProfilo((p) => p.bravura[gioco] ?? 0);
  const record = useProfilo((p) => p.record[gioco] ?? 0);
  const registra = useProfilo((p) => p.registraPartita);

  const onFine = useCallback(
    (f: FinePartita) => {
      const primaVolta =
        livello !== undefined && f.stelle > 0 && (useProfilo.getState().stelleLivelli[livello.id] ?? 0) === 0;
      const r = registra({
        gioco,
        punteggio: f.punteggio,
        stelle: f.stelle,
        bravuraDopo: f.bravuraDopo,
        livello: livello?.id,
        storia: livello?.storia,
        comboMax: f.comboMax,
        puliti: f.puliti,
        giuste: f.giuste,
        risolti: f.risolti,
        sfida,
      });
      if (primaVolta && livello) onPrimaStella(livello.id);
      // Test di salto superato (almeno 2 stelle): le tappe prima si aprono. Se il 5° sasso
      // dell'isola sotto prende così la sua prima stella, sulla mappa le nuvole si aprono.
      if (salto && f.stelle >= 2) {
        const quinto = SENTIERO[(salto - 1) * 5 - 1];
        const nuovo = quinto !== undefined && (useProfilo.getState().stelleLivelli[quinto.id] ?? 0) === 0;
        saltaATappa(salto);
        if (nuovo) onPrimaStella(quinto.id);
      }
      return r;
    },
    [registra, gioco, livello, sfida, salto, saltaATappa, onPrimaStella],
  );

  const Play = GIOCHI[gioco].Play;
  // Il test di salto gioca alla difficoltà della tappa: la fascia più alta fra i suoi livelli.
  const fasciaSalto = salto
    ? SENTIERO.filter((l) => l.tappa === salto - 1).reduce<[number, number]>(
        (f, l) => [Math.max(f[0], l.limiti[0]), Math.max(f[1], l.limiti[1])],
        [0, 0],
      )
    : undefined;
  return (
    <Play
      bravura={bravura}
      record={record}
      limiti={fasciaSalto ?? livello?.limiti}
      quesiti={
        livello?.debutto && !salto && !sfida
          ? GIOCHI[gioco].tipo === 'arcade'
            ? PARTITA.lunghezzaDebutto
            : gioco === 'bersaglio'
              ? 3
              : ROMPICAPO.roundDebutto
          : undefined
      }
      etichetta={
        salto
          ? `Salta ${versoTappa(salto)} · servono 2 stelle`
          : sfida
            ? 'Sfida del giorno'
            : livello
              ? `Livello ${livello.numero}`
              : 'Palestra'
      }
      inPalestra={!livello && !sfida && !salto}
      luogo={livello && !sfida && !salto ? livello.numero - 1 : undefined}
      seme={sfida ? sfidaDel(sfida).seme : undefined}
      condividi={
        sfida
          ? (f) => {
              const primo = useProfilo.getState().sfide[sfida] ?? f;
              return testoSfida(sfida, primo.punteggio, primo.stelle);
            }
          : undefined
      }
      onFine={onFine}
      onEsci={onEsci}
    />
  );
}
