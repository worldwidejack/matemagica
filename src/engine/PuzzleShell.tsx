import { menoMovimento } from '@/anim/orologio';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PuzzleGame } from './cartuccia';
import { SCOSSA, type FinePartita, type PlayProps } from './partita';
import { Pronto } from './Pronto';
import {
  ROMPICAPO,
  bravuraConLimiti,
  bravuraDopoRompicapo,
  dentroLimiti,
  diffDopoRompicapo,
  diffIniziale,
  puntiRompicapo,
  stelleRompicapo,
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

type Esito = 'risolto' | 'saltato';

type Stato<R> = {
  round: R;
  d: number;
  indice: number;
  esiti: Esito[];
  punteggio: number;
  aiutiTotali: number;
  sbagliTotali: number;
  pulitiTotali: number;
  diffRisolti: number[];
  aiutiQui: number;
  sbagliQui: number;
  chiuso: Esito | null;
  guadagno: number;
};

/**
 * Il motore dei rompicapo: niente timer, niente vite. Si ragiona, si sbaglia
 * senza ansia, si chiede un aiuto. Possiede punti, aiuti, stelle e livello
 * adattivo per TUTTI i rompicapo; il gioco fornisce quesito, vista, controllo,
 * aiuti e spiegazione.
 */
export function PuzzleShell<R, A>({
  game,
  bravura,
  record,
  limiti,
  quesiti,
  etichetta,
  inPalestra,
  luogo,
  seme,
  condividi,
  onFine,
  onEsci,
}: PlayProps & { game: PuzzleGame<R, A> }) {
  // Con un seme (sfida del giorno) i rompicapo sono gli stessi per tutti.
  const rng = useRef<Rng>(seme !== undefined ? rngConSeme(seme) : Math.random);
  /** I rompicapo già usciti in questa partita: nessuno torna due volte. */
  const visti = useRef(new Set<string>());
  const totale = Math.min(quesiti ?? ROMPICAPO.roundPredefiniti, game.roundPerPartita ?? ROMPICAPO.roundPredefiniti);
  const [fase, setFase] = useState<'pronto' | 'gioco' | 'fine'>('pronto');
  const [st, setSt] = useState<Stato<R> | null>(null);
  const [fine, setFine] = useState<{ fine: FinePartita; riepilogo: RiepilogoPartita } | null>(null);
  const campo = useRef<HTMLDivElement>(null);
  /** Cresce a ogni partita: con l'indice, azzera la vista del gioco a ogni rompicapo. */
  const [nPartita, setNPartita] = useState(0);

  const nuovoStato = useCallback(
    (adattiva: number, indice: number, prima?: Stato<R>): Stato<R> => {
      const d = difficoltaRound(seme, indice, totale, adattiva);
      return {
        round: quesitoNuovo(() => game.generate(d, rng.current), visti.current),
        d,
        indice,
        esiti: prima?.esiti ?? [],
        punteggio: prima?.punteggio ?? 0,
        aiutiTotali: prima?.aiutiTotali ?? 0,
        sbagliTotali: prima?.sbagliTotali ?? 0,
        pulitiTotali: prima?.pulitiTotali ?? 0,
        diffRisolti: prima?.diffRisolti ?? [],
        aiutiQui: 0,
        sbagliQui: 0,
        chiuso: null,
        guadagno: 0,
      };
    },
    [game, seme, totale],
  );

  const via = useCallback(() => {
    suona('tap');
    setFine(null);
    setNPartita((n) => n + 1);
    if (seme !== undefined) rng.current = rngConSeme(seme);
    visti.current = new Set();
    setSt(nuovoStato(dentroLimiti(diffIniziale(bravura), limiti), 0));
    setFase('gioco');
  }, [bravura, limiti, nuovoStato, seme]);

  const chiudiRompicapo = (s: Stato<R>, esito: Esito): Stato<R> => {
    const pulito = s.aiutiQui === 0 && s.sbagliQui === 0;
    const guadagno = esito === 'risolto' ? puntiRompicapo(s.d, s.aiutiQui, s.sbagliQui) : 0;
    return {
      ...s,
      chiuso: esito,
      guadagno,
      punteggio: s.punteggio + guadagno,
      esiti: [...s.esiti, esito],
      aiutiTotali: s.aiutiTotali + s.aiutiQui,
      sbagliTotali: s.sbagliTotali + s.sbagliQui,
      pulitiTotali: s.pulitiTotali + (esito === 'risolto' && pulito ? 1 : 0),
      diffRisolti: esito === 'risolto' ? [...s.diffRisolti, s.d] : s.diffRisolti,
      d: dentroLimiti(diffDopoRompicapo(s.d, esito === 'risolto', pulito, ROMPICAPO.roundPredefiniti / totale), limiti),
    };
  };

  const onTry = (a: A) => {
    if (!st || st.chiuso) return;
    if (game.check(st.round, a)) {
      suona('giusto', 0.5);
      setSt(chiudiRompicapo(st, 'risolto'));
      return;
    }
    suona('sbagliato');
    vibra(100);
    if (!menoMovimento()) campo.current?.animate(SCOSSA, { duration: 400, easing: 'ease-in-out' });
    setSt({ ...st, sbagliQui: st.sbagliQui + 1 });
  };

  const aiuto = () => {
    if (!st || st.chiuso) return;
    if (st.aiutiQui >= game.aiuti(st.round).length) return;
    suona('tap');
    setSt({ ...st, aiutiQui: st.aiutiQui + 1 });
  };

  const salta = () => {
    if (!st || st.chiuso) return;
    suona('tap');
    setSt(chiudiRompicapo(st, 'saltato'));
  };

  const avanti = () => {
    if (!st) return;
    if (st.indice + 1 < totale) {
      suona('tap');
      setSt(nuovoStato(st.d, st.indice + 1, st));
      return;
    }
    const risolti = st.esiti.filter((e) => e === 'risolto').length;
    const esito = {
      punteggio: st.punteggio,
      risolti,
      saltati: totale - risolti,
      aiutiTotali: st.aiutiTotali,
      sbagliTotali: st.sbagliTotali,
      totale,
    };
    const f: FinePartita = {
      punteggio: st.punteggio,
      stelle: stelleRompicapo(esito),
      bravuraDopo: bravuraConLimiti(bravura, bravuraDopoRompicapo(bravura, st.diffRisolti), st.diffRisolti, limiti),
      dati: [
        { etichetta: 'Risolti', valore: `${risolti}/${totale}` },
        { etichetta: 'Aiuti', valore: String(st.aiutiTotali) },
      ],
      puliti: st.pulitiTotali,
      risolti,
    };
    suona('fine');
    setFine({ fine: f, riepilogo: onFine(f) });
    setFase('fine');
  };

  // Legge 2 nei rompicapo fluidi: niente «Pronto» e niente «Avanti». Risolto, la
  // soluzione si legge un attimo sopra il gioco e arriva il rompicapo dopo.
  const nelLuogo = luogo !== undefined && !inPalestra;
  const partito = useRef(false);
  useEffect(() => {
    if (!game.fluido || partito.current) return;
    partito.current = true;
    via();
  }, [game.fluido, via]);
  const avantiRif = useRef(avanti);
  useEffect(() => {
    avantiRif.current = avanti;
  });
  const chiuso = st?.chiuso ?? null;
  const indice = st?.indice ?? 0;
  useEffect(() => {
    if (!game.fluido || chiuso === null) return;
    const t = window.setTimeout(() => avantiRif.current(), chiuso === 'risolto' ? 1700 : 2800);
    return () => window.clearTimeout(t);
  }, [game.fluido, chiuso, indice]);

  if (fase === 'fine' && fine && nelLuogo) {
    return (
      <FineLuogo
        luogo={luogo ?? 0}
        vittorie={fine.fine.risolti ?? 0}
        fine={fine.fine}
        riepilogo={fine.riepilogo}
        onAncora={via}
        onCasa={() => onEsci(false)}
        onEsci={() => onEsci(true)}
      />
    );
  }

  if (fase === 'fine' && fine) {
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

  if (fase === 'pronto' || !st) {
    if (game.fluido) return null;
    return (
      <Pronto
        titolo={game.title}
        hint={game.hint}
        etichetta={etichetta}
        bravura={bravura}
        record={record}
        tipo="puzzle"
        onVia={via}
        onEsci={() => onEsci(false)}
      />
    );
  }

  const aiuti = game.aiuti(st.round);
  const View = game.View;

  return (
    <div ref={campo} data-gioco={game.id} className="osservatorio rompicapo relative flex min-h-full flex-col px-4">
      <header className="flex items-center justify-between text-lg">
        <button onClick={() => onEsci(false)} className="esci" aria-label="Esci">
          <Icona nome="chiudi"/>
        </button>
        <div className="flex gap-2" aria-label={`Rompicapo ${st.indice + 1} di ${totale}`}>
          {Array.from({ length: totale }, (_, i) => {
            const e = st.esiti[i];
            const colore =
              e === 'risolto'
                ? 'bg-oro-400'
                : e === 'saltato'
                  ? 'bg-panna-100/40'
                  : i === st.indice
                    ? 'bg-oro-400 animate-respiro'
                    : 'bg-panna-100/20';
            return <span key={i} className={`h-3 w-3 rounded-full ${colore}`} />;
          })}
        </div>
        <div className="relative min-w-16 text-right font-bold tabular-nums text-oro-400">
          {st.punteggio}
          {st.chiuso === 'risolto' && (
            <span key={`pti-${st.indice}`} className="animate-sali absolute top-6 right-0 text-base text-oro-300">
              +{st.guadagno}
            </span>
          )}
        </div>
        <Suoni />
      </header>

      <div className="battuta my-2 text-center">{etichetta} · {st.indice + 1} / {totale}</div>
      {game.id!=='bersaglio' && <div className="assistente" aria-hidden>
        <Micio sguardo={st.indice%2?1:-1} salta={st.chiuso==='risolto'}
          umore={st.chiuso==='risolto'?'felice':st.sbagliQui?'sorpreso':'attento'}/>
      </div>}

      <main className="relative flex flex-1 flex-col justify-center py-2">
        <View key={`${nPartita}-${st.indice}`} round={st.round} onTry={onTry} locked={st.chiuso !== null} sbagli={st.sbagliQui} risolto={st.chiuso !== null} />
      </main>

      {st.aiutiQui > 0 && st.chiuso === null && (
        <div className="mb-3 flex flex-col gap-2">
          {aiuti.slice(0, st.aiutiQui).map((a, i) => (
            <p key={i} className="animate-pop rounded-2xl bg-azzurro px-4 py-3 text-inchiostro">
              ✦ {a}
            </p>
          ))}
        </div>
      )}

      {game.fluido && st.chiuso !== null ? (
        <div className="pointer-events-none absolute inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+1.25rem)] z-20 flex justify-center">
          <p
            key={`sol-${st.indice}`}
            className={`animate-pop rounded-2xl px-4 py-2 text-center font-bold shadow-[0_6px_0_var(--color-notte-950)] ${st.chiuso === 'risolto' ? 'bg-oro-400 text-inchiostro' : 'bg-panna-100 text-inchiostro'}`}
          >
            {st.chiuso === 'risolto' ? '' : 'Si poteva così: '}
            {game.id==='bersaglio' && st.chiuso==='risolto' ? '✦  Centrato!' : game.soluzione(st.round)}
          </p>
        </div>
      ) : st.chiuso !== null ? (
        <div className="animate-pop flex flex-col gap-3">
          <div
            className={`rounded-2xl px-4 py-3 bg-panna-100 text-inchiostro`}
          >
            <p className={`font-bold ${st.chiuso === 'risolto' ? 'text-oro-700' : 'text-inchiostro-chiaro'}`}>
              {st.chiuso === 'risolto' ? (st.sbagliQui === 0 && st.aiutiQui === 0 ? 'Perfetto!' : 'Risolto!') : 'La soluzione'}
            </p>
            <p className="mt-1 text-inchiostro">{game.soluzione(st.round)}</p>
          </div>
          <button
            onClick={avanti}
            className="titolo rounded-full border-2 border-oro-600/50 bg-oro-400 py-3.5 text-xl font-semibold text-inchiostro shadow-[0_6px_0_var(--color-oro-600)] active:translate-y-1 active:shadow-[0_2px_0_var(--color-oro-600)]"
          >
            {st.indice + 1 < totale ? 'Avanti' : 'Fine'}
          </button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button
            onClick={aiuto}
            disabled={st.aiutiQui >= aiuti.length}
            className="flex-1 rounded-full bg-panna-100 py-3 font-bold text-inchiostro disabled:opacity-40"
          >
            ✦ Aiuto {aiuti.length > 0 ? `(${aiuti.length - st.aiutiQui})` : ''}
          </button>
          <button onClick={salta} className="rounded-full bg-panna-100/15 px-5 py-3 text-panna-100">
            Salta
          </button>
        </div>
      )}
    </div>
  );
}
