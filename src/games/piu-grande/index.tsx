import { useRef, useState, type PointerEvent as PE } from 'react';
import type { ArcadeGame, ArcadeViewProps } from '@/engine/cartuccia';
import { Micio } from '@/citta/Attori';
import { suona } from '@/audio/sfx';
import { genera, giusta, risultato, tempo, type Lato, type RoundPiuGrande } from './logica';

/** Quanti px di spinta verso il basso bastano perché l'altalena ceda. */
const SPINTA = 16;

/**
 * «Oltre la porta» (14/11): le due espressioni sono due pesi su un'altalena ferma.
 * Si spinge giù col dito quello che pesa di più; l'altalena cede, poi si muove
 * davvero secondo i valori: se avevi ragione resta giù dalla tua parte, se no
 * scatta dall'altra e il peso giusto si illumina. Il gesto è premere in basso.
 */
function Vista({ round, onAnswer, locked, given, correct }: ArcadeViewProps<RoundPiuGrande, Lato>) {
  const feedback = correct !== null;
  const vincente: Lato = round.a.valore > round.b.valore ? 'a' : 'b';
  const [premuto, setPremuto] = useState<{ lato: Lato; dy: number } | null>(null);
  const inizio = useRef<{ y: number; id: number; lato: Lato } | null>(null);
  const dato = useRef(false);

  const dai = (lato: Lato) => {
    if (dato.current) return;
    dato.current = true;
    onAnswer(lato);
  };

  const giu = (lato: Lato) => (e: PE<HTMLDivElement>) => {
    if (locked || feedback || dato.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    inizio.current = { y: e.clientY, id: e.pointerId, lato };
    setPremuto({ lato, dy: 0 });
    suona('tap');
  };
  const muovi = (e: PE<HTMLDivElement>) => {
    const i = inizio.current;
    if (!i || i.id !== e.pointerId) return;
    const dy = Math.max(0, e.clientY - i.y);
    setPremuto({ lato: i.lato, dy });
    if (dy > SPINTA) {
      inizio.current = null;
      dai(i.lato);
    }
  };
  const su = (e: PE<HTMLDivElement>) => {
    const i = inizio.current;
    if (!i || i.id !== e.pointerId) return;
    inizio.current = null;
    // Anche un tocco secco spinge: il peso è già sceso sotto il dito.
    dai(i.lato);
  };

  // L'angolo dell'asse: positivo = scende la destra (b).
  const segno = (l: Lato) => (l === 'a' ? -1 : 1);
  let angolo = 0;
  if (feedback) {
    const diff = Math.abs(round.a.valore - round.b.valore);
    const scala = Math.max(Math.abs(round.a.valore), Math.abs(round.b.valore), 1);
    angolo = segno(vincente) * (6 + Math.min(9, (diff / scala) * 60));
  } else if (premuto) {
    angolo = segno(premuto.lato) * (3 + Math.min(4, premuto.dy * 0.25));
  }

  const peso = (lato: Lato) => {
    const e = round[lato];
    const scelto = (given ?? premuto?.lato) === lato;
    const giustoQui = feedback && lato === vincente;
    const sbagliatoQui = feedback && given === lato && !correct;
    const lungo = e.testo.length;
    const corpo = lungo > 11 ? 'text-xl' : lungo > 7 ? 'text-2xl' : 'text-[2rem]';
    return (
      <div
        key={lato}
        onPointerDown={giu(lato)}
        onPointerMove={muovi}
        onPointerUp={su}
        onPointerCancel={() => { inizio.current = null; setPremuto(null); }}
        role="button"
        tabIndex={locked ? -1 : 0}
        aria-label={e.testo}
        onKeyDown={(ev) => {
          if (!locked && !feedback && (ev.key === 'Enter' || ev.key === ' ')) {
            ev.preventDefault();
            dai(lato);
          }
        }}
        className={[
          'relative flex h-[88px] w-full touch-none flex-col items-center justify-center rounded-2xl border-2 px-2 select-none',
          lato === 'a' ? 'left-0' : 'right-0',
          giustoQui
            ? 'border-oro-600 bg-oro-400 text-inchiostro shadow-[0_0_30px_var(--color-oro-500)]'
            : sbagliatoQui
              ? 'border-pericolo-600 bg-pericolo-400 text-panna-50'
              : 'border-panna-200 bg-panna-100 text-inchiostro',
          scelto && !feedback ? 'translate-y-1 shadow-none' : 'shadow-[0_5px_0_var(--color-panna-200)]',
          'transition-[transform,box-shadow,background-color] duration-100',
        ].join(' ')}
      >
        <span className={`titolo leading-none font-semibold whitespace-nowrap tabular-nums ${corpo}`}>{e.testo}</span>
        <span
          className={`mt-1.5 h-6 text-lg leading-6 font-bold tabular-nums transition-opacity duration-200 ${feedback ? 'opacity-90' : 'opacity-0'}`}
        >
          {risultato(e.valore)}
        </span>
        {!feedback && !premuto && (
          <span aria-hidden className="animate-respiro absolute bottom-1 text-sm text-inchiostro/60">
            ▼
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="confronto">
      <h2>Quale pesa di più?</h2>
      <div className="perno">
        <div className="pennone"/>
        <div className="leva" style={{ rotate: angolo+'deg', transitionDuration:feedback?'540ms':'90ms' }}>
          <div className="acrobata">
            <Micio inGiro inclinazione={angolo} sguardo={feedback ? segno(vincente) : premuto ? segno(premuto.lato) : 0}
              posa={correct===true?'evviva':correct===false?'occhi':premuto?'conta':'riposo'}/>
          </div>
          <svg className="segnavento" viewBox="0 0 360 44" aria-hidden>
            <path d="M0 19H360L345 26H16Z" fill="var(--vi-gold)"/>
            <circle cx="180" cy="22" r="7" stroke="var(--vi-ink)" strokeWidth="3" fill="var(--vi-fire)"/>
          </svg>
        </div>
        {(['a','b'] as const).map(lato => <div key={lato} className={'carico '+lato}
          style={{ marginTop:segno(lato)*26*Math.sin(angolo*Math.PI/180)+'%',transitionDuration:feedback?'540ms':'90ms'}}>
          {peso(lato)}
        </div>)}
      </div>
      <p>Tocca il valore più grande.</p>
    </div>
  );
}

export const piuGrande: ArcadeGame<RoundPiuGrande, Lato> = {
  id: 'piu-grande',
  mode: 'arcade',
  title: 'Chi è più grande?',
  hint: 'Spingi giù l’espressione che pesa di più. Stimare va benissimo.',
  generate: genera,
  View: Vista,
  check: giusta,
  timeFor: (round, d, n) => tempo(d, round, n),
  roundPerPartita: 8,
  fluido: true,
  reazione: (giusta) => (giusta ? 750 : 1300),
};
