import { useRef, useState } from 'react';
import { menoMovimento } from '@/anim/orologio';
import { suona } from '@/audio/sfx';
import { Suoni } from './Suoni';

/** L'obiettivo del giorno di partenza (3 partite): si cambia dal profilo. */
const OBIETTIVO_INIZIALE = 3;

/** La tela dei disegni dell'intro e il vano della porta spalancata (da lì parte la luce). */
const TELA = { w: 1024, h: 1536 };
const VANO = { x: 690, y: 676, w: 200, h: 352 };
/** Quanto a sinistra sta la finestra sul disegno: gatto intero, porta sul bordo destro (Jack, 14/11). */
const FUOCO_X = 0.49;

/**
 * La scaletta di «Si parte» (Jack, 23/11: niente camminata verso la porta): il gatto smette di
 * salutare, si alza e si gira verso la porta mentre si spalanca; poi la luce riempie lo schermo
 * e ci porta nel paese. Ogni quadro è un disegno intero: [millisecondi, porta, gatto].
 */
const SCALETTA: [number, number, number][] = [
  [240, 2, 2],
  [370, 2, 3],
  [500, 3, 4],
  [960, 4, 5],
  [1120, 5, 5],
];
const LUCE_DA = 1120;
const QUADRI = [1, 2, 3, 4, 5];

const aspetta = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const CHIAVI = [4, 7, 3, 5];

/** La prima somma è anche il gesto che apre il paese. */
export function Benvenuto({ onFine }: { onFine: (motivo: string, obiettivo: number) => void }) {
  const [prima, setPrima] = useState<number>();
  const [seconda, setSeconda] = useState<number>();
  const [porta, setPorta] = useState(false);
  const [quadro, setQuadro] = useState({ porta: 1, gatto: 1 });
  const scena = useRef<HTMLDivElement>(null);
  const luce = useRef<HTMLDivElement>(null);
  const bianco = useRef<HTMLDivElement>(null);

  const entra = async () => {
    const box = scena.current?.getBoundingClientRect();
    const l = luce.current;
    const b = bianco.current;
    const fine = () => onFine('', OBIETTIVO_INIZIALE);
    if (!box || !l || !b) return fine();
    // Dove cade il vano della porta: i disegni sono in object-cover, ancorati in basso.
    const s = Math.max(box.width / TELA.w, box.height / TELA.h);
    const sx = (box.width - TELA.w * s) * FUOCO_X;
    const alto = box.height - TELA.h * s;
    const vano = { x: sx + VANO.x * s, y: alto + VANO.y * s, w: VANO.w * s, h: VANO.h * s };
    Object.assign(l.style, {
      left: `${vano.x}px`,
      top: `${vano.y}px`,
      width: `${vano.w}px`,
      height: `${vano.h}px`,
    });
    const k = menoMovimento() ? 0.05 : 1;
    try {
      // 1. Le scritte si spengono (transizione CSS su `porta`); il gatto si gira, la porta si apre.
      let ora = 0;
      for (const [quando, p, g] of SCALETTA) {
        await aspetta((quando - ora) * k);
        ora = quando;
        setQuadro({ porta: p, gatto: g });
        if (p === 3 && g === 4) suona('combo');
      }
      await aspetta((LUCE_DA - ora) * k);
      // 2. La luce della porta spalancata cresce e riempie lo schermo.
      suona('livello');
      const cresce = (Math.max(box.width, box.height) / Math.min(vano.w, vano.h)) * 2.6;
      l.animate(
        [
          { opacity: 0, transform: 'scale(1)' },
          { opacity: 0.95, transform: 'scale(1.3)', offset: 0.25 },
          { opacity: 1, transform: `scale(${cresce})` },
        ],
        { duration: 760 * k, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' },
      );
      await b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420 * k, delay: 380 * k, easing: 'ease-in', fill: 'forwards' }).finished;
    } catch {
      // Animazione interrotta (pagina chiusa): si va avanti lo stesso.
    }
    fine();
  };

  const tocca = (n: number) => {
    if (porta) return;
    if (!prima || seconda || prima === n) {
      suona('tap');
      setPrima(prima === n && !seconda ? undefined : n);
      setSeconda(undefined);
      return;
    }
    setSeconda(n);
    if (prima + n === 10) {
      suona('stella');
      setPorta(true);
      void entra();
    } else suona('sbagliato');
  };
  const indizio = !prima ? 'Tocca due numeri che fanno 10.' :
    seconda ? (prima + ' + ' + seconda + ' = ' + (prima + seconda) + (porta ? '!' : '. Riprova!')) :
    prima + ' + ? = 10';
  return (
    <div
      ref={scena}
      className="soglia relative flex min-h-dvh flex-col overflow-hidden bg-notte-900"
    >
      {/* La scena dell'intro (Jack, 14/11): il gatto che saluta nel fascio di luce, la porta socchiusa a destra.
          Tutti i quadri sono già in pagina (nascosti): al «Si parte» non si aspetta nessun caricamento. */}
      {QUADRI.map((n) => (
        <img
          key={`p${n}`}
          src={`/intro/porta-${n}.webp`}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `${FUOCO_X * 100}% 100%`, visibility: n === quadro.porta ? 'visible' : 'hidden' }}
        />
      ))}
      {QUADRI.map((n) => (
        <img
          key={`g${n}`}
          src={`/intro/gatto-${n}.webp`}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `${FUOCO_X * 100}% 100%`, visibility: n === quadro.gatto ? 'visible' : 'hidden' }}
        />
      ))}
      <div
        className={`velo-soglia pointer-events-none absolute inset-0 transition-opacity duration-300 ${porta ? 'opacity-0' : ''}`}
        aria-hidden
      />
      {/* La luce della porta socchiusa: si accende, poi cresce fino a riempire lo schermo. */}
      <div
        ref={luce}
        aria-hidden
        className="pointer-events-none absolute z-20 opacity-0 mix-blend-screen"
        style={{
          borderRadius: '50% 50% 4px 4px / 18% 18% 4px 4px',
          background: 'radial-gradient(ellipse at 50% 55%, var(--color-panna-50) 0%, var(--color-oro-300) 55%, rgb(255 255 255 / 0) 100%)',
          transformOrigin: '50% 60%',
        }}
      />
      <div ref={bianco} aria-hidden className="pointer-events-none absolute inset-0 z-30 bg-oro-300 opacity-0" />
      <div className={'invito' + (porta ? ' invito-aperto' : '')}>
        <div className="invito-suoni"><Suoni /></div>
        <h1 className="marchio" aria-label="Matemagica">
          <span aria-hidden>Mate<span>magica</span></span>
        </h1>
        <p className="occhiello">Apri la porta</p>
        <p className="istruzione titolo" role="status">{indizio}</p>
        <div className="chiavi" key={seconda && !porta ? 'ritenta' : 'scegli'}>
          {CHIAVI.map(n => (
            <button key={n} className={'tessera' + (seconda && !porta && (prima === n || seconda === n) ? ' animate-trema' : '')}
              aria-pressed={prima === n || seconda === n} onClick={() => tocca(n)} disabled={porta}>{n}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
