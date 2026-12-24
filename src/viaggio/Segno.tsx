import type { GameId } from '@/engine/cartuccia';
import { Passero } from '@/citta/Attori';

const ink = 'var(--vi-ink)',
  milk = 'var(--vi-milk)',
  gold = 'var(--vi-gold)',
  fire = 'var(--vi-fire)',
  purple = 'var(--vi-purple)',
  lilac = 'var(--vi-lilac)';
const lampo = 'M0 -19 Q1 -2 17 0 Q1 1 0 19 Q-3 1 -17 0 Q-1 -2 0 -19';
const cieli = [lilac, gold, purple, fire];
const gruppo = {
  stormo: 0,
  'piu-grande': 1,
  coppie: 2,
  catena: 3,
  stima: 0,
  bersaglio: 1,
  bilancia: 2,
  regola: 1,
  quadrato: 0,
  divisori: 1,
  aree: 3,
  sudoku: 0,
  misto: 2,
  cubi: 0,
  spazio: 2,
  specchio: 3,
  tratto: 1,
  due: 1,
};

/** Il gioco in un gesto. Stesso segno in Sala, nei record e sulla sfida. */
export function Segno({ gioco, className }: { gioco: GameId | 'due'; className?: string }) {
  const cielo = cieli[gruppo[gioco]];
  return (
    <svg viewBox="0 0 88 72" aria-hidden className={'vi-segno ' + (className ?? '')} fill={ink}>
      <circle cx="44" cy="36" r="31" fill={cielo} />
      <g transform="rotate(-18 44 36)">
        <ellipse cx="44" cy="36" rx="43" ry="15" fill="none" stroke={milk} strokeWidth="1.25" />
        <path d="M14 30Q44 13 74 30L68 38H19Z" fill={cielo} />
        <circle cx="11" cy="46" r="3" fill={fire} />
      </g>
      {disegno(gioco)}
    </svg>
  );
}

function disegno(gioco: GameId | 'due') {
  switch (gioco) {
    case 'stormo':
      return (
        <>
          <svg x="20" y="6" width="48" height="51">
            <Passero n={3} />
          </svg>
          <path d="M6 57L82 54" stroke={ink} strokeWidth="3" />
        </>
      );
    case 'due':
      return (
        <>
          <svg x="8" y="16" width="33" height="36">
            <Passero />
          </svg>
          <svg x="46" y="16" width="33" height="36">
            <Passero tono={1} verso={-1} />
          </svg>
        </>
      );
    case 'coppie':
      return (
        <>
          <path d="M24 45L61 24" stroke={gold} strokeWidth="3" />
          <path d={lampo} transform="translate(25 46) rotate(-8)" fill={gold} />
          <path d={lampo} transform="translate(60 24) rotate(8)" fill={milk} />
        </>
      );
    case 'piu-grande':
      return (
        <>
          <path d="M44 40L55 60H33Z" />
          <g transform="rotate(13 44 40)">
            <path d="M8 40H79" stroke={ink} strokeWidth="4" />
            <circle cx="22" cy="31" r="9" fill={milk} />
            <circle cx="60" cy="24" r="16" fill={fire} />
          </g>
        </>
      );
    case 'catena':
      return (
        <g transform="rotate(-35 44 36)" fill="none" strokeWidth="8">
          <rect x="11" y="25" width="36" height="22" rx="11" stroke={milk} />
          <rect x="41" y="25" width="36" height="22" rx="11" stroke={ink} />
          <path stroke={milk} d="M46 41Q49 34 44 30" />
        </g>
      );
    case 'stima':
      return (
        <>
          <path d="M12 48A32 32 0 0 1 76 48Z" />
          <path d="M23 44L21 36M34 30L29 24M45 28V18M63 42L69 38" stroke={milk} strokeWidth="3" />
          <path d="M39 45L67 14 49 48Z" fill={fire} />
          <circle cx="44" cy="45" r="6" fill={gold} />
        </>
      );
    case 'bersaglio':
      return (
        <>
          <circle cx="44" cy="36" r="23" fill={fire} />
          <circle cx="44" cy="36" r="16" fill={milk} />
          <circle cx="44" cy="36" r="10" fill={fire} />
          <path d="M43 36L71 13" stroke={ink} strokeWidth="4" />
          <path d="M63 20L63 9 74 2 73 12 83 11 72 20Z" />
        </>
      );
    case 'bilancia':
      return (
        <>
          <path d="M45 11L50 57H38Z" fill={gold} />
          <path d="M8 23H80M22 23L11 44H33L22 23M66 23L55 44H77L66 23" stroke={milk} strokeWidth="2" fill="none" />
          <path d="M7 43H36A15 14 0 0 1 7 43M51 43H80A15 14 0 0 1 51 43" fill={fire} />
          <circle cx="44" cy="23" r="5" />
        </>
      );
    case 'regola':
      return (
        <>
          <circle cx="39" cy="31" r="20" stroke={ink} strokeWidth="5" fill={milk} />
          <path d="M54 46L71 62" stroke={ink} strokeWidth="8" />
          <text x="39" y="41" textAnchor="middle" fontSize="30">
            ?
          </text>
        </>
      );
    case 'quadrato':
    case 'sudoku':
      return (
        <g transform={gioco === 'quadrato' ? 'rotate(-10 44 35)' : undefined}>
          <rect x="21" y="12" width="46" height="46" fill={ink} />
          <path d="M44 13V57M22 35H66" stroke={lilac} strokeWidth="2" />
          <path d="M23 14H43V34H23Z" fill={gold} />
          <text x="33" y="30" textAnchor="middle" fontSize="17">
            {gioco === 'quadrato' ? '8' : '1'}
          </text>
          {gioco === 'quadrato' ? (
            <path d={lampo} fill={fire} transform="translate(55 47)scale(.5)" />
          ) : (
            <text x="55" y="52" textAnchor="middle" fill={milk} fontSize="17">
              4
            </text>
          )}
        </g>
      );
    case 'divisori':
      return (
        <g transform="rotate(-12 44 36)">
          <circle cx="44" cy="17" r="7" />
          <circle cx="44" cy="55" r="7" />
          <path d="M16 36H72" stroke={fire} strokeWidth="10" />
        </g>
      );
    case 'aree':
      return (
        <>
          <path d="M17 56L55 9V56Z" fill={milk} />
          <path d="M40 56L69 24V56Z" fill={ink} />
          <path d="M55 41V56H40Z" fill={gold} />
        </>
      );
    case 'cubi':
      return (
        <>
          {[
            [31, 46],
            [57, 46],
            [44, 27],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M0 -13L13 -6.5 0 0 -13 -6.5Z" fill={milk} />
              <path d="M-13 -6.5L0 0V13L-13 6.5Z" fill={gold} />
              <path d="M13 -6.5L0 0V13L13 6.5Z" fill={ink} />
            </g>
          ))}
        </>
      );
    case 'spazio':
      return (
        <>
          <path d="M12 16H32V36H42V56H12Z" fill={milk} />
          <path d="M54 26H74V56H54Z" fill={gold} />
          <path d="M22 16V56M32 36V56M12 26H32M12 36H32M12 46H42M64 26V56M54 36H74M54 46H74" stroke={ink} strokeWidth="1" opacity=".35" />
        </>
      );
    case 'specchio':
      return (
        <>
          <path d="M40 16H26V32H14V52H40Z" fill={milk} />
          <path d="M48 16H62V32H74V52H48Z" fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M44 6V66" stroke={ink} strokeWidth="2.5" strokeDasharray="5 4" />
        </>
      );
    case 'tratto':
      return (
        <>
          <path d="M26 58V30L44 13 62 30V58H26L62 30H26L62 58" fill="none" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
          {[
            [26, 58],
            [62, 58],
            [26, 30],
            [62, 30],
            [44, 13],
          ].map(([x, y]) => (
            <circle key={x + '-' + y} cx={x} cy={y} r="4.5" fill={milk} stroke={ink} strokeWidth="2" />
          ))}
        </>
      );
    case 'misto':
      return (
        <>
          <path d="M49 1L21 39H40L33 69 67 27H49Z" fill={gold} />
          <path d={lampo} transform="translate(22 18) scale(.5)" fill={milk} />
        </>
      );
  }
}

/** Ogni storia ha un emblema. Le costellazioni del bis hanno una loro traiettoria. */
export function Sigillo({ i }: { i: number }) {
  const cielo = [purple, fire, lilac, gold][i % 4];
  const segno = [gold, milk, ink, ink][i % 4];
  const numeri = ['101', 'x', '15', '7°', '1·1·2', '0', 'π', '1729'];
  const stelle = Array.from({ length: 5 }, (_, k) => ({
    x: 19 + ((k * 17 + i * k) % 46),
    y: 30 + k * 11,
  }));
  return (
    <svg viewBox="0 0 84 105" className="vi-sigillo" aria-hidden>
      <rect width="84" height="105" fill={cielo} />
      <g transform="rotate(-20 42 53)">
        <ellipse cx="42" cy="53" rx="57" ry="33" stroke={segno} strokeWidth="1.25" fill="none" />
        <circle cx="69" cy="24" r="4" fill={i % 4 === 1 ? ink : fire} />
      </g>
      {i < 8 ? (
        <text x="42" y="62" textAnchor="middle" fill={segno} fontSize={i === 7 || i === 4 ? 25 : 31}>
          {numeri[i]}
        </text>
      ) : (
        <>
          <polyline stroke={segno} strokeWidth="2" fill="none" points={stelle.map((p) => p.x + ',' + p.y).join(' ')} />
          {stelle.map((p, j) => (
            <circle key={j} cx={p.x} cy={p.y} r="3" fill={segno} />
          ))}
        </>
      )}
      <path d={lampo} transform="translate(21 20) scale(.5)" fill={segno} />
      <path d={lampo} transform="translate(65 85) scale(.4)" fill={segno} />
    </svg>
  );
}
