import { useState, type CSSProperties } from 'react';
import { livelliTappa } from '@/content/sentiero';
import { Micio, Passero } from '@/citta/Attori';
import { campana, suona } from '@/audio/sfx';
import { primoAccordo } from './partitura';

const nero = 'var(--vi-ink)',
  crema = 'var(--vi-milk)',
  rosso = 'var(--vi-fire)',
  oro = 'var(--vi-gold)',
  lilla = 'var(--vi-lilac)',
  viola = 'var(--vi-purple)',
  acqua = 'var(--vi-acqua)',
  verde = 'var(--vi-verde)';
const conta = (n: number) => Array.from({ length: n }, (_, i) => i);
const centro = (x: number, y: number): CSSProperties => ({ transformOrigin: x + 'px ' + y + 'px' });
function Stella({ x, y, r = 8, c = crema }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ') scale(' + r / 10 + ')'}
      d="M0 -16Q2 -1 12 0Q1 2 0 16Q-1 1 -12 0Q-1 -1 0 -16"
      fill={c}
    />
  );
}
function Archi({ k }: { k: number }) {
  return (
    <g transform="rotate(-12 185 318)">
      <circle cx="180" cy="298" r="127" fill={k === 5 ? oro : acqua} />
      <g className={k === 5 ? 'vi-ribalta' : ''}>
        <path d="M50 302H312L296 384H247V317H102V352H62Z" fill={nero} />
        {conta(4).map((i) => (
          <g key={i} transform={'translate(' + (i * 69 + 49) + ' 312) ' + (i % 2 ? 'scale(1 -1)' : '')}>
            <path d="M-1 0V-90Q35 -150 72 -90V0H58V-65Q35 -98 13 -65V0Z" fill={k > i ? rosso : viola} />
            <path d="M-1 0V-90Q35 -150 72 -90L61 -90Q34 -128 9 -85V-15Z" fill={k > i ? oro : lilla} />
            <path d="M8 0L13 -12V-65Q35 -98 58 -65V0Z" fill={nero} />
            <path d="M15 -7L48 -61L59 -15V0Z" fill={k > i ? verde : viola} />
            <Stella x={35} y={-45} r={8} c={k > i ? crema : lilla} />
          </g>
        ))}
        <path d="M8 311H357L332 321H24Z" fill={crema} />
        <path d="M13 319H341L321 332H63Z" fill={nero} />
        <path d="M17 311H99L78 322H39Z" fill={rosso} />
        <path d="M0 355L375 209M-15 401L388 259" stroke={crema} fill="none" strokeWidth="1.25" />
        <circle cx="235" cy="263" r="9" fill={oro} />
        <circle cx="123" cy="349" r="6" fill={rosso} />
      </g>
    </g>
  );
}
function Tartaruga({ k }: { k: number }) {
  const ordine = [4, 2, 4, 3, 1, 3, 4, 2, 4];
  return (
    <g transform="rotate(10 180 317)">
      <circle cx="177" cy="300" r="139" fill={k === 5 ? acqua : viola} />
      <ellipse cx="187" cy="306" rx="226" ry="78" fill="none" stroke={lilla} transform="rotate(-36 187 306)" />
      <g className={k === 5 ? 'vi-nuota' : ''}>
        <path
          d="M71 296Q41 241 27 252L16 231Q48 229 81 257M100 380Q81 455 12 430L73 338M206 363Q256 458 296 427L232 350M202 277Q243 186 294 208L253 284"
          fill={acqua}
        />
        <path
          d="M221 321Q279 320 283 267C285 193 376 204 353 276Q346 301 314 292Q293 367 226 371Z"
          fill={acqua}
        />
        <path d="M333 233Q307 219 301 246Q317 235 333 233" fill={verde} />
        {k === 5 ? (
          <>
            <ellipse cx="321" cy="252" rx="12" ry="17" fill={oro} />
            <ellipse cx="325" cy="254" rx="5" ry="11" fill={nero} />
            <circle cx="322" cy="250" r="2" fill={crema} />
          </>
        ) : (
          <path d="M308 249Q326 272 336 241" fill={nero} />
        )}
        <path d="M324 275Q342 288 352 264" fill={nero} />
        <path d="M40 315Q54 190 152 184Q256 183 275 316Q260 413 158 419Q57 407 40 315" fill={nero} />
        {ordine.map((m, i) => (
          <g
            key={i}
            transform={'translate(' + (100 + (i % 3) * 57) + ' ' + (245 + Math.floor(i / 3) * 57) + ')'}
          >
            <path
              d="M-23 -22L16 -27L27 -8L21 23L-14 27L-27 4Z"
              fill={k >= m ? [oro, acqua, rosso, crema][m - 1] : viola}
            />
            {k >= m ? <Stella x={0} y={0} c={nero} /> : <circle r="5" fill={lilla} />}
          </g>
        ))}
      </g>
    </g>
  );
}
function Sole({ k }: { k: number }) {
  const angolo = [-68, -54, -40, -27, -14, 0][k]!;
  return (
    <>
      <circle cx="185" cy="314" r="132" stroke={oro} fill={rosso} strokeWidth="1.5" />
      <path d="M0 400L232 293 375 354V387L134 457Z" fill={viola} />
      <ellipse cx="190" cy="383" rx="177" ry="59" stroke={crema} fill={lilla} transform="rotate(-8 190 383)" />
      <g transform="rotate(-8 190 383)">
        {conta(24).map((i) => (
          <path
            key={i}
            transform={'translate(190 383) scale(1 .32) rotate(' + i * 15 + ')'}
            fill={nero}
            d={i % 3 ? 'M-2 -166h4v23h-4Z' : 'M-6 -166L0 -115L6 -166Z'}
          />
        ))}
        <path d={'M179 381L' + (190 - 157 * Math.sin((angolo * Math.PI) / 180)) + ' 414L204 383Z'} fill={nero} />
      </g>
      <g transform={'rotate(' + angolo + ' 190 358)'}>
        {k >= 3 &&
          conta(12).map((i) => (
            <path
              key={i}
              transform={'rotate(' + i * 30 + ' 190 201)'}
              fill={oro}
              d="M185 161L190 142L197 161Z"
            />
          ))}
        <circle cx="190" cy="201" r={k ? 37 : 21} fill={oro} />
        <Stella x={190} y={201} r={k === 5 ? 20 : 11} />
        <path
          d="M190 238V363"
          fill="none"
          stroke={crema}
          strokeWidth={k >= 2 ? 4 : 1}
          strokeDasharray={k >= 2 ? '' : '4 5'}
        />
      </g>
      <path d="M158 384L190 243L215 371L187 393Z" fill={nero} />
      <path d="M190 243L187 393L215 371Z" fill={oro} />
      <path d="M190 243L178 289L199 287Z" fill={crema} />
      {k === 5 && <Stella x={188} y={377} r={22} c={crema} />}
    </>
  );
}
function Giardino({ k }: { k: number }) {
  return (
    <g>
      <circle cx="198" cy="299" r="135" fill={verde} />
      <path d="M-20 440Q55 359 111 390Q180 464 391 309" fill="none" stroke={acqua} strokeWidth="1.5" />
      <path d="M24 485Q126 401 192 440T396 364" fill="none" stroke={crema} strokeWidth="1.5" />
      <path d="M99 488Q228 454 197 299Q242 442 169 480Z" fill={k ? acqua : viola} />
      {k >= 2 && (
        <path d="M196 423Q185 354 57 344Q121 447 196 423M195 442Q210 371 347 371Q310 427 195 442" fill={acqua} />
      )}
      <g style={centro(199, 279)} className={k === 5 ? 'vi-fiore' : ''}>
        {conta(13).map((i) => (
          <path
            key={i}
            transform={'rotate(' + (i * 360) / 13 + ' 199 279)'}
            d="M197 237Q166 191 220 157Q240 210 197 237"
            fill={k === 5 ? (i % 2 ? oro : rosso) : nero}
            opacity={k === 5 ? 1 : 0.37}
          />
        ))}
        <circle cx="199" cy="279" r={k >= 3 ? 73 : 40} fill={k >= 3 ? rosso : nero} />
        {k >= 4 ? (
          conta(55).map((i) => {
            const a = i * 2.39996323,
              r = 8.7 * Math.sqrt(i);
            return (
              <circle
                key={i}
                cx={199 + Math.cos(a) * r}
                cy={279 + Math.sin(a) * r}
                r={3 + Math.sqrt(i) * 0.45}
                fill={i % 3 ? oro : crema}
              />
            );
          })
        ) : (
          <Stella x={199} y={279} r={k === 3 ? 35 : 18} c={oro} />
        )}
      </g>
    </g>
  );
}
function Orologio({ k }: { k: number }) {
  return (
    <g>
      {conta(3).map((i) => (
        <g key={i} transform={'rotate(' + (i * 60 + 17) + ' 188 308)'}>
          <ellipse
            cx="188"
            cy="308"
            rx="164"
            ry="88"
            fill="none"
            stroke={k > i ? [rosso, oro, lilla][i] : viola}
            strokeWidth={k > i ? 12 : 2}
          />
          <circle cx="352" cy="308" r="12" fill={k > i ? crema : viola} />
        </g>
      ))}
      <g className={k >= 4 ? 'vi-fiore' : ''} style={centro(188, 308)}>
        <circle cx="188" cy="308" r="116" fill={nero} />
        {conta(12).map((i) => (
          <g key={i} transform={'rotate(' + 30 * i + ' 188 308)'}>
            <path d="M180 199L196 199L187 231Z" fill={k >= 3 ? oro : viola} />
            {i % 3 === 0 && <Stella x={188} y={161} c={rosso} />}
          </g>
        ))}
      </g>
      <ellipse
        cx="188"
        cy="308"
        rx="46"
        ry="72"
        stroke={k === 5 ? crema : lilla}
        strokeWidth="24"
        fill={k === 5 ? rosso : nero}
        transform="rotate(23 188 308)"
      />
      <Stella x={188} y={308} r={k === 5 ? 29 : 9} />
    </g>
  );
}
function Leva({ k }: { k: number }) {
  const a = 20 - k * 8;
  return (
    <>
      <circle cx="192" cy="306" r="141" fill={verde} />
      {conta(5).map((i) => (
        <path
          d={'M-20 ' + (213 + i * 57) + 'L395 ' + (166 + i * 57)}
          key={i}
          stroke={acqua}
          strokeWidth="1"
          opacity=".65"
        />
      ))}
      <path d="M98 456L188 367L253 437Z" fill={nero} />
      <path d="M188 367L253 437L180 445Z" fill={acqua} />
      <g transform={'rotate(' + a + ' 188 367)'}>
        <path d="M12 360H357L342 375H28Z" fill={crema} />
        <path d="M14 360H337L354 354Z" fill={oro} />
        <circle cx="188" cy="367" r="12" fill={rosso} stroke={nero} strokeWidth="5" />
        <g transform="translate(270 287)">
          <circle r="74" fill={oro} />
          <path d="M-70 -22Q-42 29 69 26A74 74 0 0 1 -70 -22" fill={rosso} />
          <ellipse
            cx="0"
            cy="0"
            rx="103"
            ry="21"
            stroke={nero}
            strokeWidth="3"
            fill="none"
            transform="rotate(-21)"
          />
          <Stella x={29} y={-33} r={12} />
        </g>
        {conta(5).map((i) => (
          <path
            key={i}
            d={'M36 ' + (342 - 20 * i) + 'h81l11 16H28Z'}
            fill={k > i ? (i % 2 ? rosso : oro) : nero}
            opacity={k > i ? 1 : 0.4}
          />
        ))}
      </g>
      {k === 5 && (
        <>
          <Stella x={85} y={194} r={16} c={oro} />
          <Stella x={129} y={241} r={11} />
        </>
      )}
    </>
  );
}
function Osservatorio({ k }: { k: number }) {
  const [suonate, accendi] = useState(0);
  const [primo] = useState(primoAccordo);
  const visibili = [0, 1, 3, 5, 6, 7][k] ?? 0;
  function tocca(i: number) {
    campana(i, primo);
    accendi((s) => (s === 127 ? 1 << i : s | (1 << i)));
  }
  return (
    <>
      <circle cx="166" cy="317" r="123" fill={k === 5 ? oro : viola} />
      <path d="M34 437Q59 225 233 319L256 430Z" fill={lilla} />
      <path d="M109 432Q92 317 182 305Q244 298 256 430Z" fill={nero} />
      <path d="M51 434H304L266 459H86Z" fill={rosso} />
      <path d="M169 357L124 432H135L176 379L197 432H213L188 357Z" fill={oro} />
      <g transform={'rotate(' + (-48 + k * 4) + ' 173 330)'}>
        <path d="M84 316L292 294V361L84 341Z" fill={acqua} />
        <path d="M113 335L293 331V361L113 340Z" fill={verde} />
        <path d="M82 309H102V346H82ZM267 284H303V375H267Z" fill={rosso} />
        <ellipse cx="303" cy="329" rx="13" ry="45" fill={k >= 3 ? crema : oro} />
        <circle cx="177" cy="330" r="16" stroke={nero} fill={oro} strokeWidth="7" />
      </g>
      {k === 5 && (
        <g style={centro(290, 270)} className="vi-porta">
          <path d="M290 262L17 194Q146 108 364 192L319 278Z" fill={crema} opacity=".35" />
          <path d="M302 270L51 160L159 212L140 167Z" fill={oro} />
        </g>
      )}
      <path d="M32 242Q148 102 340 226" fill="none" stroke={lilla} strokeWidth="1.5" />
      {conta(7).map((i) => {
        const f = i / 6,
          x = 32 + 232 * f + 76 * f * f,
          y = 242 - 280 * f + 264 * f * f;
        const attiva = i < visibili;
        const presa = suonate & (1 << i);
        return (
          <g
            key={i}
            transform={'translate(' + x + ' ' + y + ')'}
            className={attiva ? 'vi-tocca' : ''}
            role={attiva ? 'button' : undefined}
            tabIndex={attiva ? 0 : undefined}
            aria-label={attiva ? 'Suona la luce ' + (i + 1) : undefined}
            onClick={() => attiva && tocca(i)}
            onKeyDown={(e) => {
              if (attiva && (e.key === ' ' || e.key === 'Enter')) {
                e.preventDefault();
                tocca(i);
              }
            }}
          >
            <circle r="23" fill="transparent" />
            <g
              className={presa ? 'vi-pizzico' : ''}
              style={{ animationDelay: k === 5 && !presa ? 150 + i * 125 + 'ms' : undefined }}
            >
              <circle
                r={presa ? 17 : 13}
                fill={presa ? crema : attiva ? (i < primo ? rosso : oro) : nero}
                stroke={crema}
              />
              <Stella x={0} y={0} r={presa ? 11 : 7} c={presa ? nero : crema} />
            </g>
          </g>
        );
      })}
      {suonate === 127 && (
        <g role="img" aria-label="Costellazione del gatto" className="vi-sorge" style={centro(166, 318)}>
          <circle cx="166" cy="317" r="115" fill={nero} />
          <path
            d="M95 238L143 269L193 266L223 231L233 326L213 356L164 390L115 365L88 321Z M112 304L143 318L162 344L186 317L210 295M162 344L86 352M162 344L245 330"
            fill="none"
            stroke={lilla}
            strokeWidth="2"
          />
          {[
            [95, 238],
            [143, 269],
            [193, 266],
            [223, 231],
            [233, 326],
            [213, 356],
            [164, 390],
            [115, 365],
            [88, 321],
            [143, 318],
            [186, 317],
            [162, 344],
          ].map(([x, y], i) => (
            <Stella key={i} x={x!} y={y!} r={i === 9 || i === 10 ? 13 : 7} c={i === 11 ? rosso : oro} />
          ))}
        </g>
      )}
    </>
  );
}

const tappe = [Archi, Tartaruga, Sole, Giardino, Orologio, Leva, Osservatorio];
function Bis({ k, n }: { k: number; n: number }) {
  const prove = livelliTappa(n).length;
  const punti = conta(prove + 1).map(
    (i) => [48 + i * 275 / prove, 224 + Math.round((148 * (1 + Math.sin((n * 17 + i * 29) * 0.3))) / 2)] as const,
  );
  return (
    <>
      <ellipse cx="183" cy="307" rx="155" ry="126" transform="rotate(-23 183 307)" fill={viola} opacity=".42" />
      <ellipse cx="183" cy="307" rx="184" ry="116" transform="rotate(26 183 307)" fill="none" stroke={lilla} />
      {punti.map(([x, y], i) => (
        <g key={i}>
          {i > 0 && (
            <path
              d={'M' + punti[i - 1]!.join(' ') + 'L' + x + ' ' + y}
              fill="none"
              stroke={k >= i ? oro : lilla}
              strokeWidth={k >= i ? 4 : 1}
              strokeDasharray={k >= i ? '' : '4 8'}
            />
          )}
          <Stella x={x} y={y} r={k >= i ? 18 : 8} c={k >= i ? oro : lilla} />
        </g>
      ))}
    </>
  );
}
export function Luogo({ n, k, nuovo, entra }: { n: number; k: number; nuovo: boolean; entra?: () => void }) {
  const Vista = tappe[n - 2];
  const prove = livelliTappa(n).length;
  const passo = 250 / prove;
  const x = 61 + passo * k;
  return (
    <>
      <g className={nuovo ? 'vi-sorge' : ''} style={centro(188, 310)}>
        {Vista ? <Vista k={k} /> : <Bis k={k} n={n} />}
      </g>
      <path d="M-5 510Q178 574 382 494" stroke={lilla} strokeWidth="1.5" strokeDasharray="3 7" fill="none" />
      <path
        d={'M0 510Q' + x / 2 + ' ' + (510 + x * 0.17) + ' ' + x + ' ' + (510 + 0.34 * x - 0.001 * x * x)}
        stroke={oro}
        strokeWidth="3"
        fill="none"
      />
      {conta(k).map((i) => (
        <Stella
          key={i}
          x={61 + passo * i}
          y={510 + 0.34 * (61 + passo * i) - 0.001 * (61 + passo * i) ** 2}
          c={oro}
          r={6}
        />
      ))}
      <g
        transform={'translate(' + x + ' ' + (510 + 0.34 * x - 0.001 * x * x) + ')'}
        onClick={entra ?? (() => suona('cip'))}
        style={{ cursor: 'pointer' }}
      >
        <g className={nuovo ? 'vi-paso' : ''}>
          <path d="M-58 -5L52 -10L20 26L-28 18Z" fill={viola} />
          <path d="M-63 -7L57 -12L34 -1L-56 2Z" fill={rosso} />
          <svg x="-55" y="-109" width="110" height="102" overflow="visible">
            <Micio inGiro sguardo={k > 2 ? -1 : 1} posa={k === prove ? 'evviva' : nuovo ? 'complice' : 'riposo'} />
          </svg>
          <rect x="-55" y="-110" width="109" height="129" fill="transparent" />
        </g>
      </g>
      <g
        transform={'translate(' + (k > 2 ? 74 : 295) + ' 493)'}
        style={{ cursor: 'pointer' }}
        onClick={() => campana(k, primoAccordo())}
      >
        <svg x="-24" y="-10" width="48" height="51" overflow="visible">
          <Passero tono={n % 5} verso={k > 2 ? 1 : -1} />
        </svg>
      </g>
    </>
  );
}
