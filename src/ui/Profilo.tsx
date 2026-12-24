import { memoria } from '@/profilo/memoria';
import { CHIAVE_DOPPIO, riepilogo } from '@/notturno/salvataggi';
import { useState } from 'react';
import { suona } from '@/audio/sfx';
import { SENTIERO } from '@/content/sentiero';
import { STELLE } from '@/content/stelle';
import { STORIE } from '@/content/storie';
import { GIOCHI, ORDINE_GIOCHI } from '@/games/registro';
import { MEDAGLIE, NOMI_GRADO, grado, prossimaSoglia, type DatiMedaglie } from '@/profilo/medaglie';
import { OBIETTIVI } from '@/profilo/giornata';
import { SALVA_FIAMMA_MAX, giornoLocale, giornoMeno, livelloDa, statoFiamma } from '@/profilo/progressione';
import { CHIAVE, leggi, aperta } from '@/concerto/regole';
import { ENIGMI } from '@/due/strade';
import { useProfilo } from '@/profilo/store';
import { Segno as IconaGioco } from '@/viaggio/Segno';
import { Micio } from '@/citta/Attori';
import { livelloCorrente } from './progressi';
import { titolo } from '@/viaggio/capitoli';
import { Medaglione, Scheda } from './kit';

import { Installa } from './Installa';

/** Il profilo: chi sei nel gioco, cosa hai fatto, le medaglie, le impostazioni. */
export function Profilo() {
  const p = useProfilo();
  const r = riepilogo();
  const spartito = leggi();
  const voci = Object.keys(spartito).length;
  const oggi = giornoLocale(new Date());
  const liv = livelloDa(p.xp);
  const fiamma = statoFiamma(p.streak, oggi, p.salvaFiamma);
  const recordGiorni = Math.max(p.stat.streakMax, fiamma.giorni);
  const stelleTot = Object.values(p.stelleLivelli).reduce<number>((s, n) => s + n, 0);
  const dati: DatiMedaglie = {
    stat: p.stat,
    partite: p.partite,
    xp: p.xp,
    livello: liv.livello,
    carte: p.carte.length,
    stelleLivelli: p.stelleLivelli,
  };
  const qui = livelloCorrente(p.stelleLivelli);
  const capitolo = SENTIERO[qui]!.tappa;
  const prese = MEDAGLIE.filter((m) => grado(m, dati) > 0).length;

  return (
    <div className="vi-profilo">
      <h2>Profilo</h2>
      <div className="vi-ritratto">
        <div className="vi-volto">
          <Micio posa="complice" sguardo={1} inGiro />
        </div>
        <div>
          <small>
            {capitolo <= 8 ? 'Capitolo ' + capitolo : 'Bis'} · Livello {qui + 1}
          </small>
          <strong>{titolo(capitolo)}</strong>
        </div>
      </div>
      <div className="vi-numeri">
        <Numero valore={stelleTot} etichetta={stelleTot === 1 ? 'stella' : 'stelle'} />
        <Numero valore={p.carte.length} etichetta={p.carte.length === 1 ? 'carta' : 'carte'} />
        <Numero valore={p.partite} etichetta={p.partite === 1 ? 'partita' : 'partite'} />
      </div>
      <Impostazioni />
      <details className="vi-indice">
        <summary>Modalità</summary>
        <Scheda className="mt-3">
          <h3 className="titolo text-xl font-semibold">Doppio centro</h3>
          <p className="mt-1 text-sm">
            {r.giorni} {r.giorni === 1 ? 'numero del giorno risolto' : 'numeri del giorno risolti'}
            <span className="block text-inchiostro-chiaro">{r.bis} con due soluzioni</span>
          </p>
          <p className="text-sm">
            {r.libere} {r.libere === 1 ? 'partita libera completata' : 'partite libere completate'}
          </p>
          <dl className="mt-3 space-y-1.5 border-t border-inchiostro/15 pt-3 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="font-bold">Giro sulla bilancia</dt>
              <dd>
                {p.giro.fatti} {p.giro.fatti === 1 ? 'giro completato' : 'giri completati'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-bold">In due</dt>
              <dd>
                {p.strade.length} {p.strade.length === 1 ? 'enigma' : 'enigmi'} su {ENIGMI.length}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="font-bold">Concerto della luna</dt>
              <dd className="text-right">
                {voci} {voci === 1 ? 'voce' : 'voci'} su 12
                <span className="block text-xs text-inchiostro-chiaro">
                  {aperta(spartito) === 3 ? 'Finale sbloccato' : 'Isola ' + (aperta(spartito) + 1) + ' di 3'}
                </span>
              </dd>
            </div>
          </dl>
        </Scheda>
      </details>
      <details className="vi-indice">
        <summary>Statistiche e calendario</summary>

        {/* Livello e grado */}
        <Scheda className="mt-4">
          <div className="flex items-center gap-4">
            <span className="titolo flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-oro-400 text-3xl font-semibold shadow-[0_0_0_3px_var(--color-oro-600)]">
              {liv.livello}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-wider text-inchiostro-chiaro uppercase">Livello {liv.livello}</p>
              <p className="titolo text-2xl font-semibold">{liv.grado}</p>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-panna-200">
                <div
                  className="h-full rounded-full bg-oro-500"
                  style={{ width: `${(liv.xpNelLivello / liv.xpPerIlProssimo) * 100}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-inchiostro-chiaro">
                {liv.xpNelLivello} / {liv.xpPerIlProssimo} XP per il livello {liv.livello + 1}
              </p>
            </div>
          </div>
          <p className="mt-3 border-t border-inchiostro/15 pt-3 text-sm text-inchiostro-chiaro">
            Guadagni XP con Doppio centro, i giri sulla bilancia, il Viaggio e la Sala giochi. Due soluzioni dello
            stesso enigma contano come una partita.
          </p>
        </Scheda>

        {/* Fiamma e calendario */}
        <Scheda className="mt-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="titolo text-2xl font-semibold">
                {fiamma.giorni} {fiamma.giorni === 1 ? 'giorno' : 'giorni di fila'}
              </p>
              <p className="text-sm text-inchiostro-chiaro">
                Record di {recordGiorni} {recordGiorni === 1 ? 'giorno' : 'giorni'}
                {fiamma.protetta && ' · Serie protetta'}
              </p>
            </div>
            <div className="text-right" aria-label={`${p.salvaFiamma} salva-fiamma su ${SALVA_FIAMMA_MAX}`}>
              <p className="text-2xl tracking-widest">
                {Array.from({ length: SALVA_FIAMMA_MAX }, (_, i) => (
                  <span key={i} className={i < p.salvaFiamma ? '' : 'opacity-25 grayscale'}>
                    ◆
                  </span>
                ))}
              </p>
              <p className="text-xs text-inchiostro-chiaro">salva-fiamma</p>
            </div>
          </div>
          <Calendario giorni={p.giorniGiocati} oggi={oggi} />
          <p className="mt-2 text-xs text-inchiostro-chiaro">
            Si vince un salva-fiamma a 3 giorni di fila e poi ogni 7.
          </p>
        </Scheda>

        {/* Numeri */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Numero valore={p.stat.giuste} etichetta={p.stat.giuste === 1 ? 'risposta giusta' : 'risposte giuste'} />
          <Numero
            valore={p.stat.rompicapoRisolti}
            etichetta={p.stat.rompicapoRisolti === 1 ? 'rompicapo risolto' : 'rompicapo risolti'}
          />

          <Numero
            valore={`${p.carte.length}/${STORIE.length + (p.stelleLivelli.L40 ? STELLE.length : 0)}`}
            etichetta={p.carte.length === 1 ? 'carta del Viaggio' : 'carte del Viaggio'}
          />
          <Numero valore={p.stat.comboMax} etichetta="miglior combo" />
        </div>
      </details>
      <details className="vi-indice">
        <summary>
          Medaglie{' '}
          <span className="text-base text-panna-100/60">
            {prese}/{MEDAGLIE.length}
          </span>
        </summary>
        <ul className="mt-3 grid grid-cols-1 gap-2">
          {MEDAGLIE.map((m) => {
            const g = grado(m, dati);
            const v = m.valore(dati);
            const soglia = prossimaSoglia(m, dati);
            return (
              <li
                key={m.id}
                className="flex items-center gap-3 rounded-2xl bg-panna-100 px-3 py-2.5 text-inchiostro shadow"
              >
                <Medaglione icona={m.icona} grado={g} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="titolo text-lg font-semibold">{m.nome}</span>
                    <span className="text-xs font-bold text-inchiostro-chiaro tabular-nums">
                      {g > 0 && NOMI_GRADO[g]}
                      {g === 3 ? ' ✓' : `${g ? ' · ' : ''}${Math.min(v, soglia)}/${soglia}`}
                    </span>
                  </div>
                  <p className="text-sm text-inchiostro-chiaro">{m.descrizione.replace('{n}', String(soglia))}</p>
                  <div className="mt-1 flex gap-1">
                    {m.soglie.map((s, i) => (
                      <span key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-panna-200">
                        <span
                          className="block h-full rounded-full bg-oro-500"
                          style={{
                            width: `${Math.min(1, Math.max(0, (v - (m.soglie[i - 1] ?? 0)) / (s - (m.soglie[i - 1] ?? 0)))) * 100}%`,
                          }}
                        />
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </details>
      <details className="vi-indice">
        <summary>Difficoltà dei classici</summary>
        {!Object.keys(p.bravura).length && <p>Gioca in Sala giochi per scoprire il tuo livello.</p>}
        {!!Object.keys(p.bravura).length && (
          <Scheda className="mt-3">
            <ul className="flex flex-col gap-2.5">
              {ORDINE_GIOCHI.filter((g) => p.bravura[g] !== undefined).map((g) => {
                const b = p.bravura[g] ?? 0;
                return (
                  <li key={g} className="flex items-center gap-3">
                    <IconaGioco gioco={g} className="h-9 w-9" />
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between text-sm">
                        <span className="truncate">{GIOCHI[g].titolo}</span>
                        <span className="font-bold tabular-nums">{b.toFixed(1)}</span>
                      </span>
                      <span className="mt-1 block h-2 overflow-hidden rounded-full bg-panna-200">
                        <span className="block h-full rounded-full bg-oro-500" style={{ width: `${b * 10}%` }} />
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Scheda>
        )}
      </details>
      <details className="vi-indice text-sm leading-relaxed">
        <summary className="cursor-pointer font-bold text-panna-50">Privacy e salvataggi</summary>
        <p className="mt-3">
          Matemagica salva progressi e preferenze su questo dispositivo. Il browser e l’app Android hanno salvataggi
          separati. Puoi azzerare il profilo con “Cancella i progressi”.
        </p>
        <p className="mt-2">
          Non servono account. Il gioco non usa pubblicità o strumenti di analisi. Quando scegli di condividere un
          risultato, decidi tu a chi inviarlo.
        </p>
        <p className="mt-2">
          {location.hostname === 'appassets.androidplatform.net'
            ? 'Questa versione Android contiene tutti i giochi e funziona senza Internet.'
            : 'Il sito è ospitato su Vercel. Per consegnare i file al browser, il servizio riceve informazioni tecniche sulla connessione, incluso l’indirizzo IP.'}
        </p>
        <Azzera />
      </details>
      <div className="mt-5">
        <Installa />
      </div>
    </div>
  );
}

function Numero({ valore, etichetta }: { valore: number | string; etichetta: string }) {
  return (
    <div className="rounded-2xl bg-panna-100 px-2 py-3 text-center text-inchiostro shadow">
      <p className="titolo text-2xl font-semibold tabular-nums">{valore}</p>
      <p className="text-xs leading-tight text-inchiostro-chiaro">{etichetta}</p>
    </div>
  );
}

const GIORNI_SETTIMANA = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];

/** Le ultime 5 settimane, da lunedì a domenica: i giorni giocati sono accesi. */
function Calendario({ giorni, oggi }: { giorni: string[]; oggi: string }) {
  const giocati = new Set(giorni);
  // Giorno della settimana di oggi, con la settimana che parte da lunedì.
  const dow = (new Date().getDay() + 6) % 7;
  // L'ultima riga finisce con la domenica di questa settimana.
  const fine = giornoMeno(oggi, -(6 - dow));
  const allineate = Array.from({ length: 35 }, (_, i) => giornoMeno(fine, 34 - i));
  return (
    <div className="mt-3">
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-inchiostro-chiaro">
        {GIORNI_SETTIMANA.map((g, i) => (
          <span key={i}>{g}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {allineate.map((g) => {
          const futuro = g > oggi;
          const on = giocati.has(g);
          return (
            <span
              key={g}
              title={g}
              className={[
                'flex aspect-square items-center justify-center rounded-lg text-[11px] tabular-nums',
                on
                  ? 'bg-oro-400 font-bold text-inchiostro'
                  : futuro
                    ? 'bg-transparent text-panna-200'
                    : 'bg-panna-200/60 text-inchiostro-chiaro',
                g === oggi ? 'ring-2 ring-notte-800' : '',
              ].join(' ')}
            >
              {Number(g.slice(8))}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Impostazioni() {
  const muto = useProfilo((p) => p.muto);
  const setMuto = useProfilo((p) => p.setMuto);
  const vibrazione = useProfilo((p) => p.vibrazione);
  const setVibrazione = useProfilo((p) => p.setVibrazione);
  const obiettivo = useProfilo((p) => p.benvenuto.obiettivo);
  const setObiettivo = useProfilo((p) => p.setObiettivo);

  return (
    <>
      <h3 className="titolo mt-5 text-xl">Impostazioni</h3>
      <Scheda className="vi-preferenze mt-2 flex flex-col p-2">
        <Interruttore etichetta="Suoni" acceso={!muto} onCambia={(v) => setMuto(!v)} />
        <Interruttore etichetta="Vibrazione" acceso={vibrazione} onCambia={setVibrazione} />
      </Scheda>
      <details className="vi-indice">
        <summary>Obiettivo facoltativo</summary>
        <p className="mb-2">Quante partite al giorno?</p>
        <div className="grid gap-2 min-[365px]:grid-cols-3" role="radiogroup" aria-label="Obiettivo del giorno">
          {OBIETTIVI.map((o) => (
            <button
              key={o.partite}
              role="radio"
              aria-checked={obiettivo === o.partite}
              onClick={() => {
                suona('tap');
                setObiettivo(o.partite);
              }}
              className={`text-inchiostro flex min-h-11 items-center justify-between rounded-2xl px-3 py-2 text-sm min-[365px]:block min-[365px]:px-0 ${obiettivo === o.partite ? 'bg-oro-400 font-bold' : 'bg-panna-50 text-inchiostro-chiaro'}`}
            >
              {o.nome}
              <span className="block text-xs">
                {o.partite} {o.partite === 1 ? 'partita' : 'partite'}
              </span>
            </button>
          ))}
        </div>
      </details>
    </>
  );
}

function Azzera() {
  const azzera = useProfilo((p) => p.azzera);
  const [conferma, setConferma] = useState(0);
  return (
    <div className="mt-2 text-center">
      {conferma === 0 ? (
        <button onClick={() => setConferma(1)} className="min-h-11 text-sm text-panna-100 underline underline-offset-4">
          Cancella i progressi
        </button>
      ) : (
        <Scheda className="text-center">
          <p className="font-bold">Cancellare tutto?</p>
          <p className="mt-1 text-sm text-inchiostro-chiaro">
            Perderai i progressi di tutti i giochi, le carte e le medaglie. Anche le preferenze torneranno ai valori
            iniziali. Non puoi annullare questa scelta.
          </p>
          <div className="mt-3 flex justify-center gap-3">
            <button onClick={() => setConferma(0)} className="min-h-11 rounded-full bg-panna-50 px-3 py-2 font-bold">
              No, tienili
            </button>
            <button
              onClick={() => {
                for (const k of [CHIAVE, CHIAVE_DOPPIO, 'matemagica-sosta-v1']) memoria.removeItem(k);
                azzera();
                setConferma(0);
                window.scrollTo(0, 0);
              }}
              className="min-h-11 rounded-full bg-pericolo-600 px-3 py-2 font-bold text-panna-50"
            >
              Sì, cancella
            </button>
          </div>
        </Scheda>
      )}
    </div>
  );
}

function Interruttore({
  etichetta,
  acceso,
  onCambia,
}: {
  etichetta: string;
  acceso: boolean;
  onCambia: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={acceso}
      onClick={() => {
        onCambia(!acceso);
        suona('tap');
      }}
      className="flex items-center justify-between rounded-2xl px-3 py-2.5 text-left"
    >
      <span>{etichetta}</span>
      <span className={`relative h-7 w-12 rounded-full transition-colors ${acceso ? 'bg-oro-500' : 'bg-panna-200'}`}>
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-panna-50 shadow transition-[left] ${acceso ? 'left-[1.4rem]' : 'left-0.5'}`}
        />
      </span>
    </button>
  );
}
