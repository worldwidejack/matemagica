import { CAMBIO_GIOCO } from '@/engine/tempi';
import type { FC } from 'react';
import type { ArcadeGame, ArcadeViewProps, GameId } from '@/engine/cartuccia';
import { scegli, type Rng } from '@/engine/caso';
import { piuGrande } from '../piu-grande';
import { quantiCubi } from '../cubi';
import { chiCopre } from '../spazio';
import { catena } from '../catena';
import { stimaLampo } from '../stima';

/**
 * Lampo misto: i giochi arcade mescolati, un quesito ciascuno. È una cartuccia
 * come le altre: il motore non sa che dentro ci sono cinque giochi.
 *
 * Ogni quesito porta con sé la vista e il controllo del suo gioco, così i tipi
 * dei cinque giochi restano separati.
 */
type Pezzo = {
  gioco: GameId;
  titolo: string;
  round: unknown;
  View: FC<ArcadeViewProps<unknown, unknown>>;
  check: (a: unknown) => boolean;
  tempo: number;
  rivelazione: number;
  /** La pausa del gioco da cui viene il quesito (i cubi si guardano più a lungo). */
  reazione?: (giusta: boolean) => number;
};

function pezzo<R, A>(g: ArcadeGame<R, A>, d: number, rng: Rng, n: number): Pezzo {
  const round = g.generate(d, rng, undefined, n);
  return {
    gioco: g.id,
    titolo: g.title,
    round,
    // Sicuro: la vista riceve sempre il quesito generato dal suo stesso gioco.
    View: g.View as unknown as FC<ArcadeViewProps<unknown, unknown>>,
    check: (a) => g.check(round, a as A),
    tempo: g.timeFor(round, d, n) + CAMBIO_GIOCO,
    rivelazione: g.revealFor?.(round) ?? 0,
    reazione: g.reazione ? (giusta) => g.reazione!(giusta, round) : undefined,
  };
}

function carta<R, A>(gioco: ArcadeGame<R, A>) {
  return { id: gioco.id, pesca: (d: number, rng: Rng, n: number) => pezzo(gioco, d, rng, n) };
}

/** Cinque giochi a un tocco solo: conti e figure si alternano. */
const MAZZO = [carta(piuGrande), carta(stimaLampo), carta(catena), carta(quantiCubi), carta(chiCopre)];

function genera(d: number, rng: Rng, precedente?: Pezzo, n = 0): Pezzo {
  // Nessuna memoria fra due partite. Anche se si rigenera un doppione,
  // il gioco da escludere è sempre quello mostrato per ultimo.
  const gioco = scegli(rng, MAZZO.filter((g) => g.id !== precedente?.gioco));
  return gioco.pesca(d, rng, n);
}

function Vista(props: ArcadeViewProps<Pezzo, unknown>) {
  const { round, ...resto } = props;
  const V = round.View;
  return (
    <div className="flex flex-col gap-3">
      <p className="animate-pop self-center rounded-full bg-panna-100/15 px-3 py-0.5 text-xs font-bold tracking-[0.18em] text-oro-300 uppercase">
        {round.titolo}
      </p>
      <V round={round.round} {...resto} />
    </div>
  );
}

export const lampoMisto: ArcadeGame<Pezzo, unknown> = {
  id: 'misto',
  mode: 'arcade',
  title: 'Lampo misto',
  hint: 'Un quesito per gioco, sempre diverso: tieni il passo!',
  generate: genera,
  View: Vista,
  check: (r, a) => r.check(a),
  timeFor: (r) => r.tempo,
  revealFor: (r) => r.rivelazione,
  roundPerPartita: 8,
  // Tutti i giochi dentro sono fluidi: anche il misto non si ferma mai.
  fluido: true,
  reazione: (giusta, r) => r.reazione?.(giusta) ?? (giusta ? 750 : 1300),
};
