import type { ReactNode } from 'react';
import { suona } from '@/audio/sfx';
import type { GameId } from '@/engine/cartuccia';
import type { Medaglia } from '@/profilo/medaglie';

/**
 * I mattoni dell'interfaccia nello stile approvato (riferimento: stile della P,
 * ambientazione della T). Carta panna e inchiostro sopra il cielo dell'ora blu,
 * pulsanti oro a pillola, titoli in Grandstander.
 */

type BottoneProps = {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variante?: 'oro' | 'carta' | 'vuoto';
  freccia?: boolean;
  className?: string;
  respira?: boolean;
};

/** Il pulsante principale: pillola oro con testo in inchiostro e freccia, come "Continua →". */
export function Bottone({
  children,
  onClick,
  disabled,
  variante = 'oro',
  freccia,
  className = '',
  respira,
}: BottoneProps) {
  const stili = {
    oro: 'bg-oro-400 text-inchiostro border-2 border-oro-600/50 shadow-[0_6px_0_var(--color-oro-600),0_10px_24px_rgb(0_0_0/0.25)] active:translate-y-1 active:shadow-[0_2px_0_var(--color-oro-600)]',
    carta:
      'bg-panna-100 text-inchiostro border-2 border-panna-200 shadow-[0_4px_0_var(--color-panna-200)] active:translate-y-0.5 active:shadow-none',
    vuoto: 'text-panna-100/70 underline-offset-4 hover:underline',
  }[variante];
  return (
    <button
      onClick={() => {
        if (disabled) return;
        suona('tap');
        onClick?.();
      }}
      disabled={disabled}
      className={[
        'titolo flex items-center justify-center gap-3 rounded-full px-8 py-3.5 text-xl font-semibold transition-transform disabled:opacity-40',
        stili,
        respira ? 'animate-respiro' : '',
        className,
      ].join(' ')}
    >
      <span>{children}</span>
      {freccia && <Icona nome="freccia" className="h-5 w-5" />}
    </button>
  );
}

/** Contatore su carta: fiamma, stelle, livello… (le due pillole sotto il titolo del riferimento). */
export function Pillola({
  icona,
  valore,
  etichetta,
  tono = 'pesca',
}: {
  icona: ReactNode;
  valore: ReactNode;
  etichetta: string;
  tono?: 'pesca' | 'azzurro' | 'panna';
}) {
  const sfondo = { pesca: 'bg-pesca', azzurro: 'bg-azzurro', panna: 'bg-panna-100' }[tono];
  return (
    <div
      className={`flex items-center gap-2 rounded-2xl ${sfondo} px-3.5 py-2 text-inchiostro shadow-[0_3px_10px_rgb(0_0_0/0.18)]`}
    >
      <span className="text-2xl leading-none">{icona}</span>
      <span className="leading-tight">
        <span className="titolo block text-xl font-semibold tabular-nums">{valore}</span>
        <span className="block text-xs text-inchiostro-chiaro">{etichetta}</span>
      </span>
    </div>
  );
}

/** Scheda di carta panna: per missioni, giochi, risultati. */
export function Scheda({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl bg-panna-100 p-4 text-inchiostro shadow-[0_6px_20px_rgb(0_0_0/0.22)] ${className}`}>
      {children}
    </div>
  );
}

type NomeIcona =
  | Medaglia['icona']
  | 'freccia'
  | 'chiudi'
  | 'suono'
  | 'muto'
  | 'lucchetto'
  | 'stella'
  | 'indietro'
  | 'persona'
  | 'condividi';

/** Icone a tratto, stesso spessore delle linee dell'illustrazione. */
const tratti: Record<NomeIcona, ReactNode> = {
  fiamma: <path d="M12 2c1 5-6 7-4 12-2-1-3-3-3-4-4 14 15 15 15 4 0-5-4-10-8-12Zm0 19c-3-2-1-5 1-7 0 2 4 4 1 7" />,
  bussola: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="m17 7-3 7-7 3 3-7Z" />
    </>
  ),
  corona: <path d="M5 16 2 6l6 4 4-7 4 7 6-4-3 10H5Zm1 4h12" />,
  gemma: <path d="M2 9l5-5h10l5 5-10 12L2 9Zm0 0h20M10 4 8 9l4 12 4-12-2-5" />,
  idea: <path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 4h4m-2-4v-6m-2-2 2 2 2-2" />,
  calcolo: (
    <>
      <rect x="3.5" y="2" width="17" height="20" rx="3" />
      <path d="M8 7h8m-8 5h.2m3.8 0h.2m3.8 0h.2M8 17h.2m3.8 0h.2m3.8 0h.2" />
    </>
  ),
  bacchetta: <path d="m3 18 12-12 3 3L6 21Zm8-8 3 3M5 3v4M3 5h4m11 10v5m-2.5-2.5h5M20 2v2m-1-1h2" />,
  luna: <path d="M20.5 14.5A9.5 9.5 0 1 1 10 3a8 8 0 0 0 10.5 11.5ZM17.5 3v5M15 5.5h5" />,
  freccia: <path d="M4 12h15m-6-6 6 6-6 6" />,
  indietro: <path d="M20 12H5m6-6-6 6 6 6" />,
  mappa: (
    <>
      <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </>
  ),
  fulmine: <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z" />,
  carte: (
    <>
      <rect x="3.5" y="5" width="11" height="15" rx="2" transform="rotate(-8 9 12.5)" />
      <rect x="9.5" y="4" width="11" height="15" rx="2" />
      <path d="m15 9 .9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" />
    </>
  ),
  chiudi: <path d="M6 6l12 12M18 6 6 18" />,
  suono: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  muto: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="m16 9.5 5 5m0-5-5 5" />
    </>
  ),
  lucchetto: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  stella: <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />,
  condividi: (
    <>
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" />
      <path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12" />
    </>
  ),
  persona: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  calendario: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="m12 12.5.8 1.7 1.9.2-1.4 1.3.4 1.9-1.7-.9-1.7.9.4-1.9-1.4-1.3 1.9-.2z" />
    </>
  ),
};
export function Icona({ nome, className = 'h-6 w-6' }: { nome: NomeIcona; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {tratti[nome]}
    </svg>
  );
}

/** Le tre stelle sotto un livello o nel risultato. */
export function Stelline({ n, className = '' }: { n: number; className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} aria-label={`${n} ${n === 1 ? 'stella' : 'stelle'} su 3`}>
      {[1, 2, 3].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className="h-[1em] w-[1em]" aria-hidden>
          <path
            d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"
            fill={i <= n ? 'var(--color-oro-400)' : 'rgb(255 255 255 / 0.25)'}
            stroke={i <= n ? 'var(--color-oro-600)' : 'none'}
            strokeWidth={1.2}
          />
        </svg>
      ))}
    </span>
  );
}

/** Il disco della medaglia: bronzo, argento o oro intorno all'icona. */
export function Medaglione({
  icona,
  grado,
  grande,
}: {
  icona: Medaglia['icona'];
  grado: 0 | 1 | 2 | 3;
  grande?: boolean;
}) {
  const anello = ['ring-panna-200', 'ring-tramonto', 'ring-azzurro', 'ring-oro-500'][grado];
  const fondo = ['bg-panna-50 text-inchiostro-chiaro', 'bg-pesca', 'bg-panna-50', 'bg-oro-300'][grado];
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full ring-4 ${anello} ${fondo} ${
        grande ? 'h-16 w-16' : 'h-11 w-11'
      }`}
    >
      <Icona nome={icona} className={`${grande ? 'size-9' : 'size-6'} ${grado ? 'text-inchiostro' : ''}`} />
    </span>
  );
}

// I due fogli sono illustrati su una griglia. Il piccolo margine evita che
// affiorino i bordi adiacenti alle densità di schermo non intere.
const LOCANDINE: Record<GameId, number> = {
  stormo: 0,
  'piu-grande': 1,
  coppie: 2,
  catena: 3,
  stima: 4,
  bersaglio: 5,
  bilancia: 6,
  regola: 7,
  quadrato: 8,
  divisori: 9,
  aree: 10,
  misto: 11,
  sudoku: 8,
  cubi: 8,
  spazio: 10,
  specchio: 10,
  tratto: 7,
};
export function IconaGioco({ gioco, className = 'h-14 w-14' }: { gioco: GameId; className?: string }) {
  const i = LOCANDINE[gioco];
  return (
    <span
      aria-hidden
      className={'locandina ' + className}
      style={{ backgroundPosition: (i % 4) * 33 + 0.5 + '% ' + (Math.floor(i / 4) * 49 + 1) + '%' }}
    >
      {gioco === 'sudoku' && <b>1 2 3</b>}
    </span>
  );
}

export function Illustrazione({ i }: { i: number }) {
  return (
    <span
      className="illustrazione"
      aria-hidden
      style={{ backgroundPosition: (i % 4) * 33 + 0.5 + '% ' + (i < 4 ? 1 : 99) + '%' }}
    />
  );
}
