import { menoMovimento } from '@/anim/orologio';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ArcadeGame } from './cartuccia';
import { SCOSSA, type FinePartita, type PlayProps } from './partita';
import { Pronto } from './Pronto';
import {
  PARTITA,
  bravuraConLimiti,
  bravuraDopoPartita,
  dentroLimiti,
  diffDopoRisposta,
  diffIniziale,
  moltiplicatore,
  punti,
  stelle as calcolaStelle,
  type Limiti,
} from './regole';
import { Suoni } from '@/ui/Suoni';
import { Risultato } from './Risultato';
import { FineLuogo } from '@/ui/FineLuogo';
import { Icona } from '@/ui/kit';
import { Micio } from '@/citta/Attori';
import { suona, vibra } from '@/audio/sfx';
import { quesitoNuovo, rngConSeme, type Rng } from './caso';
import type { RiepilogoPartita } from '@/profilo/store';
import { difficoltaRound } from '@/profilo/sfida';

type Stato<R, A> = {
  fase: 'pronto' | 'gioco' | 'fine';
  round: R | null;
  d: number;
  punteggio: number;
  vite: number;
  combo: number;
  comboMax: number;
  roundGiocati: number;
  giuste: number;
  errori: number;
  diffGiuste: number[];
  given: A | null;
  correct: boolean | null;
  revealing: boolean;
  locked: boolean;
  /** Cresce a ogni evento: rilancia le animazioni (CSS keyed). */
  colpo: number;
  guadagno: number;
  /** Il `colpo` in cui sono stati presi gli ultimi punti: solo lì si mostra il "+N". */
  colpoPunti: number;
  /** Il `colpo` dell'ultimo errore: lì si mostra il lampo rosso. */
  colpoErrore: number;
  budget: number;
  inizio: number;
  annuncioCombo: number | null;
  /** Le vittorie (giuste e parziali): ognuna accende una luce nel luogo. */
  vittorie: number;
  /** Numero del quesito: la vista del gioco si azzera a ogni quesito nuovo. */
  nRound: number;
};

function statoIniziale<R, A>(bravura: number, limiti?: Limiti): Stato<R, A> {
  return {
    fase: 'pronto',
    round: null,
    d: dentroLimiti(diffIniziale(bravura), limiti),
    punteggio: 0,
    vite: PARTITA.vite,
    combo: 0,
    comboMax: 0,
    roundGiocati: 0,
    giuste: 0,
    errori: 0,
    diffGiuste: [],
    given: null,
    correct: null,
    revealing: false,
    locked: true,
    colpo: 0,
    guadagno: 0,
    colpoPunti: -1,
    colpoErrore: -1,
    budget: 1,
    inizio: 0,
    annuncioCombo: null,
    vittorie: 0,
    nRound: 0,
  };
}

const PAUSA_GIUSTA = 420;
const PAUSA_SBAGLIATA = 1100;

function rapiditaOra<R, A>(st: Stato<R, A>): number {
  return Math.max(0, Math.min(1, 1 - (performance.now() - st.inizio) / st.budget));
}

/** Una risposta giusta (finale o parziale): punti, combo, suono. */
function premia<R, A>(st: Stato<R, A>, rapidita: number): void {
  const prima = moltiplicatore(st.combo);
  st.guadagno = punti(st.d, rapidita, st.combo);
  st.punteggio += st.guadagno;
  st.combo++;
  st.comboMax = Math.max(st.comboMax, st.combo);
  st.colpo++;
  st.colpoPunti = st.colpo;
  st.vittorie++;
  const dopo = moltiplicatore(st.combo);
  if (dopo > prima) {
    st.annuncioCombo = dopo;
    suona('combo');
    vibra(25);
  } else {
    suona('giusto', st.combo / 12);
  }
}

/** Una risposta sbagliata (finale o parziale): vita, combo, suono, scossa. */
function punisci<R, A>(st: Stato<R, A>, campo: HTMLDivElement | null): void {
  st.errori++;
  st.vite--;
  st.combo = 0;
  st.colpo++;
  st.colpoErrore = st.colpo;
  suona('sbagliato');
  vibra(120);
  if (!menoMovimento()) campo?.animate(SCOSSA, { duration: 400, easing: 'ease-in-out' });
}

/**
 * Il motore arcade: possiede timer, vite, combo, punteggio, livello adattivo,
 * suoni e risultato — per TUTTI i giochi arcade. Il gioco riceve un quesito e
 * restituisce risposte.
 *
 * Lo stato vive in un ref (i timer lo leggono sempre aggiornato); a ogni evento
 * se ne fa una copia per il disegno. Il timer visivo è un'animazione CSS:
 * zero render per frame.
 */
export function ArcadeShell<R, A>({
  game,
  bravura,
  limiti,
  quesiti,
  precedenti = 0,
  etichetta,
  inPalestra,
  luogo,
  seme,
  condividi,
  onFine,
  onEsci,
}: PlayProps & { game: ArcadeGame<R, A> }) {
  // Con un seme (sfida del giorno) i quesiti sono gli stessi per tutti.
  const rng = useRef<Rng>(seme !== undefined ? rngConSeme(seme) : Math.random);
  /** I quesiti già usciti in questa partita: nessuno torna due volte. */
  const visti = useRef(new Set<string>());
  const totale = Math.min(quesiti ?? PARTITA.lunghezza, game.roundPerPartita ?? PARTITA.lunghezza, PARTITA.lunghezza);
  const s = useRef<Stato<R, A>>(statoIniziale<R, A>(bravura, limiti));
  // I timer leggono e scrivono il ref; lo schermo si disegna da questa copia.
  const [st, setVista] = useState<Stato<R, A>>(() => statoIniziale<R, A>(bravura, limiti));
  const ridisegna = useCallback(() => setVista({ ...s.current }), []);
  const timer = useRef<{
    id: number | null;
    scadenza: number;
    azione: () => void;
    fermoDa: number | null;
  } | null>(null);
  const campo = useRef<HTMLDivElement>(null);
  const [fine, setFine] = useState<{ fine: FinePartita; riepilogo: RiepilogoPartita } | null>(null);

  const pulisci = useCallback(() => {
    if (timer.current?.id != null) window.clearTimeout(timer.current.id);
    timer.current = null;
  }, []);
  // Un solo conto alla rovescia, anche fra risposta e quesito successivo.
  const attendi = useCallback((azione: () => void, ms: number) => {
    pulisci();
    const ora = performance.now();
    timer.current = {
      id: document.hidden ? null : window.setTimeout(azione, ms),
      scadenza: ora + ms,
      azione,
      fermoDa: document.hidden ? ora : null,
    };
  }, [pulisci]);
  // Stessa pausa per il pulsante e per una telefonata: congela anche la
  // sequenza di Catena. Al ritorno il giocatore decide quando riprendere.
  const [inPausa, mostraPausa] = useState(false);
  const sospendi = useCallback(() => {
    const t = timer.current;
    if (!t || t.fermoDa !== null) return;
    if (t.id !== null) window.clearTimeout(t.id);
    t.id = null;
    t.fermoDa = performance.now();
    mostraPausa(true);
  }, []);
  const riprendi = () => {
    const t = timer.current;
    if (!t || t.fermoDa === null || document.hidden) return;
    const ora = performance.now();
    const pausa = ora - t.fermoDa;
    t.scadenza += pausa;
    t.fermoDa = null;
    if (!s.current.locked) s.current.inizio += pausa;
    t.id = window.setTimeout(t.azione, Math.max(0, t.scadenza - ora));
    mostraPausa(false);
  };
  useEffect(() => {
    const visibilita = () => {
      if (document.hidden) sospendi();
      else if (timer.current?.fermoDa != null) mostraPausa(true);
    };
    document.addEventListener('visibilitychange', visibilita);
    return () => {
      document.removeEventListener('visibilitychange', visibilita);
      pulisci();
    };
  }, [pulisci, sospendi]);

  const chiudi = useCallback(() => {
    pulisci();
    const st = s.current;
    const esito = {
      punteggio: st.punteggio,
      giuste: st.giuste,
      errori: st.errori,
      roundGiocati: st.roundGiocati,
      comboMax: st.comboMax,
    };
    const f: FinePartita = {
      punteggio: st.punteggio,
      stelle: calcolaStelle(esito, totale),
      bravuraDopo: bravuraConLimiti(bravura, bravuraDopoPartita(bravura, st.diffGiuste), st.diffGiuste, limiti),
      dati: [
        { etichetta: 'Giuste', valore: `${st.giuste}/${st.roundGiocati}` },
        { etichetta: 'Combo max', valore: String(st.comboMax) },
      ],
      comboMax: st.comboMax,
      giuste: st.giuste,
    };
    st.fase = 'fine';
    st.locked = true;
    suona('fine');
    setFine({ fine: f, riepilogo: onFine(f) });
    ridisegna();
  }, [bravura, limiti, onFine, pulisci, ridisegna, totale]);

  // Riferimento stabile per i timer annidati.
  const risposta = useRef<(a: A | null) => void>(() => {});

  const avviaTimer = useCallback(() => {
    const st = s.current;
    if (st.round === null) return;
    st.revealing = false;
    st.locked = false;
    st.budget = game.timeFor(st.round, st.d, precedenti);
    st.inizio = performance.now();
    st.colpo++;
    ridisegna();
    attendi(() => risposta.current(null), st.budget);
  }, [attendi, game, precedenti, ridisegna]);

  const nuovoRound = useCallback(() => {
    const st = s.current;
    if (st.roundGiocati >= totale || st.vite <= 0) return chiudi();
    st.d = difficoltaRound(seme, st.roundGiocati, totale, st.d);
    const precedente = st.round ?? undefined;
    st.round = quesitoNuovo(() => game.generate(st.d, rng.current, precedente, precedenti), visti.current);
    st.nRound++;
    st.given = null;
    st.correct = null;
    st.annuncioCombo = null;
    const reveal = game.revealFor?.(st.round) ?? 0;
    if (reveal > 0) {
      st.revealing = true;
      st.locked = true;
      st.colpo++;
      ridisegna();
      attendi(avviaTimer, reveal);
    } else {
      avviaTimer();
    }
  }, [attendi, game, chiudi, avviaTimer, precedenti, ridisegna, seme, totale]);

  const rispondi = useCallback(
    (a: A | null) => {
      const st = s.current;
      if (timer.current?.fermoDa != null || st.locked || st.round === null || st.fase !== 'gioco') return;
      pulisci();
      st.locked = true;
      const rapidita = a === null ? 0 : rapiditaOra(st);
      const ok = a !== null && game.check(st.round, a);
      st.given = a;
      st.correct = ok;
      st.roundGiocati++;
      if (ok) {
        st.giuste++;
        st.diffGiuste.push(st.d);
        premia(st, rapidita);
      } else {
        punisci(st, campo.current);
      }
      st.d = dentroLimiti(diffDopoRisposta(st.d, ok, rapidita, undefined, PARTITA.round / totale), limiti);
      ridisegna();
      // Nei giochi fluidi la pausa è solo il tempo in cui l'oggetto reagisce.
      const pausa = game.reazione?.(ok, st.round) ?? (ok ? PAUSA_GIUSTA : PAUSA_SBAGLIATA);
      attendi(nuovoRound, pausa);
    },
    [attendi, game, limiti, nuovoRound, pulisci, ridisegna, totale],
  );
  useEffect(() => {
    risposta.current = rispondi;
  }, [rispondi]);

  const onHit = useCallback(() => {
    const st = s.current;
    if (timer.current?.fermoDa != null || st.locked || st.fase !== 'gioco') return;
    premia(st, rapiditaOra(st));
    ridisegna();
  }, [ridisegna]);

  const onMiss = useCallback(() => {
    const st = s.current;
    if (timer.current?.fermoDa != null || st.locked || st.fase !== 'gioco') return;
    punisci(st, campo.current);
    ridisegna();
    if (st.vite <= 0) {
      st.locked = true;
      attendi(chiudi, PAUSA_SBAGLIATA);
    }
  }, [attendi, chiudi, ridisegna]);

  const onAnswer = useCallback((a: A) => risposta.current(a), []);

  const via = useCallback(() => {
    if (s.current.fase === 'gioco' || document.hidden) return;
    pulisci();
    setFine(null);
    s.current = statoIniziale<R, A>(bravura, limiti);
    s.current.fase = 'gioco';
    if (seme !== undefined) rng.current = rngConSeme(seme);
    visti.current = new Set();
    suona('tap');
    nuovoRound();
  }, [bravura, limiti, nuovoRound, pulisci, seme]);

  const nelLuogo = luogo !== undefined && !inPalestra;

  if (st.fase === 'fine' && fine && nelLuogo) {
    return (
      <FineLuogo
        luogo={luogo ?? 0}
        vittorie={st.vittorie}
        fine={fine.fine}
        riepilogo={fine.riepilogo}
        onAncora={via}
        onCasa={() => onEsci(false)}
        onEsci={() => onEsci(true)}
      />
    );
  }

  if (st.fase === 'fine' && fine) {
    return (
      <Risultato
        titolo={game.title}
        etichetta={etichetta}
        fine={fine.fine}
        riepilogo={fine.riepilogo}
        inPalestra={inPalestra}
        condividi={condividi?.(fine.fine)}
        onAncora={via}
        onEsci={() => onEsci(true)}
      />
    );
  }

  if (st.fase === 'pronto') {
    return (
      <Pronto
        titolo={game.title}
        gioco={game.id}
        nelViaggio={nelLuogo}
        etichetta={etichetta}
        totale={totale}
        aTempo
        onVia={via}
        onEsci={() => onEsci(false)}
      />
    );
  }

  const molt = moltiplicatore(st.combo);
  const feedback = st.correct !== null;
  const View = game.View;

  return (
    <>
    <div ref={campo} inert={inPausa} data-gioco={game.id} className="osservatorio relative flex min-h-full flex-col px-4">
      {/* Bagliore di sfondo: cresce col combo, il gioco "si scalda". */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: Math.min(0.9, st.combo / 12),
          background: 'radial-gradient(circle at 50% 40%, var(--color-oro-500) 0%, transparent 65%)',
          mixBlendMode: 'soft-light',
        }}
      />
      {st.colpoErrore === st.colpo && (
        <div key={`flash-${st.colpo}`} className="animate-flash pointer-events-none absolute inset-0 bg-pericolo-400/25" />
      )}

      <header className="relative flex items-center justify-between text-lg">
        <button onClick={() => { pulisci(); onEsci(false); }} className="esci" aria-label="Esci">
          <Icona nome="chiudi"/>
        </button>
        <div className="flex gap-1.5 text-2xl" aria-label={`${st.vite} vite`}>
          {Array.from({ length: PARTITA.vite }, (_, i) => (
            <span key={i} className={i < st.vite ? 'text-[#ff6a54]' : 'text-panna-100/25'}>
              ♥
            </span>
          ))}
        </div>
        <div className="relative min-w-16 text-right font-bold tabular-nums text-oro-400">
          {st.punteggio}
          {st.colpoPunti === st.colpo ? (
            <span key={`pti-${st.colpo}`} className="animate-sali absolute top-6 right-0 text-base text-oro-300">
              +{st.guadagno}
            </span>
          ) : null}
        </div>
        <button className="vi-ferma" onClick={sospendi} aria-label="Pausa">
          <span aria-hidden />
        </button>
        <Suoni />
      </header>

      <div className="relative mt-2 flex items-center justify-between text-sm font-bold text-panna-50">
        <span className="battuta" role="status">
          {feedback && st.given === null ? 'Tempo scaduto' : etichetta} · {Math.min(st.roundGiocati + (feedback ? 0 : 1), totale)} / {totale}
        </span>
        {molt > 1 && (
          <span key={`molt-${molt}`} className="animate-pop rounded-full bg-oro-400 px-3 py-0.5 font-bold text-inchiostro">
            ×{molt}
          </span>
        )}
      </div>

      <div className="clessidra relative mt-2 h-2 overflow-hidden rounded-full bg-notte-950/50">
        {!st.revealing && !feedback && st.fase === 'gioco' && (
          <div
            key={st.nRound}
            className="animate-timer h-full rounded-full bg-oro-400"
            ref={(barra) => {
              // La durata globale ridotta a 0,01 ms nasconderebbe il tempo
              // rimasto. Conserva la scadenza e avanza di circa un passo al secondo.
              if (!barra) return;
              barra.style.setProperty('animation-duration', `${st.budget}ms`, 'important');
              barra.style.animationTimingFunction = menoMovimento()
                ? `steps(${Math.ceil(st.budget / 1000)}, end)`
                : 'linear';
            }}
          />
        )}
      </div>

      {st.annuncioCombo !== null && st.colpoPunti === st.colpo && (
        <div
          key={`combo-${st.colpo}`}
          className="animate-annuncio pointer-events-none absolute inset-x-0 top-1/3 z-10 text-center text-5xl font-black text-oro-400 drop-shadow-[0_0_20px_var(--color-oro-500)]"
        >
          COMBO ×{st.annuncioCombo}!
        </div>
      )}

      <main className={`relative flex flex-1 flex-col justify-center ${nelLuogo ? 'py-3' : 'py-6'}`}>
        {st.round !== null && (
          <View
            key={st.nRound}
            round={st.round}
            onAnswer={onAnswer}
            onHit={onHit}
            onMiss={onMiss}
            locked={st.locked}
            revealing={st.revealing}
            given={st.given}
            correct={st.correct}
          />
        )}
      </main>
      {game.id!=='piu-grande' && <div className="assistente" aria-hidden>
        <Micio sguardo={st.nRound%2?1:-1} salta={st.colpoPunti===st.colpo}
          umore={st.colpoErrore===st.colpo?'sorpreso':st.colpoPunti===st.colpo?'felice':'attento'}/>
      </div>}
    </div>
    {inPausa && (
      <section className="vi-sosta" role="dialog" aria-modal="true" aria-label="In pausa">
        <p>{etichetta} · {game.title}</p>
        <h1>In pausa</h1>
        <button className="vi-continua" onClick={riprendi}>Riprendi</button>
        <button onClick={() => { pulisci(); onEsci(false); }}>Esci</button>
      </section>
    )}
    </>
  );
}
