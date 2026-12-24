import { livelliTappa } from '@/content/sentiero';
import { Luogo } from './Luoghi';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Micio, Passero } from '@/citta/Attori';
import { campana, suona } from '@/audio/sfx';
import { primoAccordo } from './partitura';

const ink = 'var(--vi-ink)',
  milk = 'var(--vi-milk)',
  fire = 'var(--vi-fire)',
  lilac = 'var(--vi-lilac)',
  gold = 'var(--vi-gold)',
  purple = 'var(--vi-purple)';
const sette = Array.from({ length: 7 }, (_, i) => i);
export function Astro({
  x,
  y,
  r = 5,
  color = milk,
  angle = 0,
}: {
  x: number;
  y: number;
  r?: number;
  color?: string;
  angle?: number;
}) {
  return (
    <path
      fill={color}
      transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + r / 10 + ')'}
      d="M0 -14Q1 -1 11 0Q1 1 0 14Q-1 1 -11 0Q-1 -1 0 -14"
    />
  );
}

function Cielo() {
  return (
    <g aria-hidden="true">
      {Array.from({ length: 71 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 73 + 11 * i * i) % 375}
          cy={150 + ((31 * i * i + 133 * i) % 414)}
          r={i % 4 === 0 ? 1.35 : 0.65}
          opacity={i % 3 === 0 ? 0.85 : 0.45}
          fill={lilac}
        />
      ))}
      <Astro x={40} y={226} r={10} />
      <Astro x={320} y={160} r={6} color={gold} />
      <Astro x={93} y={175} r={4} />
      <Astro x={353} y={371} r={7} />
      <Astro x={25} y={348} r={4} />
      <Astro x={352} y={488} r={5} color={gold} />
    </g>
  );
}

function Tastiera({
  accesa,
  accordo,
  nuovo,
  pulsa,
}: {
  accesa: boolean;
  accordo: number;
  nuovo: boolean;
  pulsa: (n: number) => void;
}) {
  const nota = useRef(-1);
  const [attiva, luce] = useState(-1);
  const coda = useRef(0);
  function suonaQui(i: number) {
    if (i < 0 || i > 6 || !accesa) return;
    campana(i, accordo);
    luce(i);
    pulsa(i);
    clearTimeout(coda.current);
    coda.current = window.setTimeout(() => luce(-1), 320);
  }
  useEffect(() => {
    const eventi =
      nuovo && accesa ? sette.map((i) => window.setTimeout(() => campana(i, accordo), 240 + 110 * i)) : [];
    return () => {
      eventi.forEach(clearTimeout);
      clearTimeout(coda.current);
    };
  }, [nuovo, accesa, accordo]);
  function tocca(e: PointerEvent<SVGGElement>) {
    const m = e.currentTarget.getScreenCTM();
    if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const i = Math.round((pt.x - 74) / 39);
    if (i === nota.current) return;
    nota.current = i;
    suonaQui(i);
  }
  return (
    <g
      className={accesa ? 'vi-tocca' : ''}
      role={accesa ? 'group' : undefined}
      aria-label={accesa ? 'Arpa delle sette stelle' : undefined}
      onPointerDown={(e) => {
        if (!accesa) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        nota.current = -1;
        tocca(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) tocca(e);
      }}
    >
      <path
        d="M41 320L337 320"
        stroke={accesa ? milk : lilac}
        strokeWidth={accesa ? 2 : 1}
        strokeDasharray={accesa ? '' : '2 4'}
      />
      {sette.map((i) => (
        <g
          key={i}
          transform={'translate(' + (74 + i * 39) + ' 320)'}
          role={accesa ? 'button' : undefined}
          aria-label={accesa ? 'Suona la stella ' + (i + 1) : undefined}
          tabIndex={accesa ? 0 : undefined}
          onClick={(e) => {
            if (e.detail === 0) suonaQui(i);
          }}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              suonaQui(i);
            }
          }}
        >
          <rect x="-20" y="-25" width="40" height="50" fill="transparent" />
          <g
            className={attiva === i ? 'vi-pizzico' : nuovo ? 'vi-accendi' : ''}
            style={{ animationDelay: attiva === i ? '0ms' : 240 + i * 110 + 'ms' }}
          >
            <circle
              r={accesa ? 11 : 5}
              fill={accesa ? (i < accordo ? fire : gold) : ink}
              stroke={accesa ? milk : lilac}
              strokeWidth={1.4}
            />
            {accesa && <Astro x={0} y={0} r={5} color={i < accordo ? milk : ink} />}
          </g>
        </g>
      ))}
    </g>
  );
}

function Luna({ passi: k, nuovo, pulsa }: { passi: number; nuovo: boolean; pulsa: (n: number) => void }) {
  const accesa = k >= 1,
    asse = k >= 3 ? 0 : -19;
  const [primo] = useState(primoAccordo);
  return (
    <>
      {k === 5 && (
        <g className="vi-raggi">
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              transform={'rotate(' + 15 * i + ' 188 324)'}
              d="M180 174L188 150L196 174Z"
              fill={i % 2 ? fire : gold}
            />
          ))}
        </g>
      )}
      <g transform={'rotate(' + asse + ' 188 342)'}>
        <g className={nuovo && k === 3 ? 'vi-raddrizza' : ''}>
          <ellipse cx="188" cy="337" rx="226" ry="89" fill="none" stroke="#9786b4" />
          <path d="M42 298A148 148 0 0 1 334 298Z" fill={accesa ? gold : lilac} />
          <path
            d="M45 291Q115 175 292 224Q258 180 173 176Q75 190 45 291"
            fill={accesa ? '#ffe5a6' : '#e4d7ff'}
          />
          <path d="M42 298H334L289 310L81 310Z" fill={accesa ? fire : purple} />
          <path d="M40 345L333 345A147 147 0 0 1 40 345" fill={accesa ? '#ff8b64' : '#9973ca'} />
          <path d="M40 345L333 345L289 357L81 357Z" fill={accesa ? '#ffca73' : lilac} />
          {k === 5 && <path d="M42 298H334L333 345H40Z" fill={ink} />}
          <path d="M-38 337A226 89 0 0 0 414 337" fill="none" stroke={milk} strokeWidth="1.25" />
          <circle cx="266" cy="420" r="8" fill={fire} />
          <circle cx="287" cy="417" r="3" fill={milk} />
          {k >= 2 && (
            <g>
              <path
                d="M91 388L156 449 216 384 144 402 106 375 91 388M156 449L234 422 216 384"
                fill="none"
                stroke={ink}
                strokeWidth="2.5"
                className={nuovo && k === 2 ? 'vi-disegna' : ''}
              />
              {[
                [91, 388],
                [156, 449],
                [216, 384],
                [144, 402],
                [106, 375],
                [234, 422],
              ].map(([x, y], i) => (
                <Astro key={i} x={x!} y={y!} color={i % 2 ? ink : milk} r={9} />
              ))}
            </g>
          )}
          <Tastiera accesa={accesa} accordo={primo} nuovo={nuovo && k === 1} pulsa={pulsa} />
        </g>
      </g>
      <g pointerEvents="none" transform={asse ? '' : 'translate(-46 6)'}>
        {k >= 4 && (
          <g className={nuovo ? 'vi-porta' : ''}>
            <path d="M240 281L141 163 252 171 314 242Z" fill={milk} />
            <path d="M239 257L185 202 211 214 223 160 246 232Z" fill={fire} />
          </g>
        )}
        <path
          d="M205 290L221 282L226 223L238 228L242 203L249 230L257 219L264 271L278 265L278 271L205 296Z"
          fill={ink}
        />
        <path d="M232 286V262Q239 247 246 259V281Z" fill={accesa ? milk : gold} />
        <path d="M239 222L241 165" stroke={ink} strokeWidth="2" />
        <Astro x={241} y={177} r={14} color={fire} angle={8} />
        <path d="M249 232L251 245M232 238V245" stroke={lilac} strokeWidth="3" />
        {k >= 4 && <path d="M232 285L246 280L270 300L191 300Z" fill={milk} />}
      </g>
      <path
        d="M305 279C388 250 348 415 315 461Q209 559 81 514"
        fill="none"
        stroke={accesa ? gold : '#a797cb'}
        strokeWidth={accesa ? 3 : 1.5}
        strokeDasharray={accesa ? '' : '4 5'}
        pointerEvents="none"
        className={nuovo && k === 1 ? 'vi-disegna' : ''}
      />
    </>
  );
}

const posizioni = [
  [82, 516, 120],
  [286, 462, 120],
  [321, 383, 95],
  [77, 299, 87],
  [287, 298, 86],
  [194, 298, 85],
] as const;
export function Mondo({
  passi,
  capitolo,
  entra,
  nuovo = false,
}: {
  capitolo: number;
  passi: number;
  entra?: () => void;
  nuovo?: boolean;
}) {
  const [x, y, w] = posizioni[passi] ?? posizioni[0];
  const [guarda, muovi] = useState<number>();
  const [esulta, salta] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function pulsa(n: number) {
    muovi(n < 3 ? -1 : 1);
    salta(n === 6);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      muovi(undefined);
      salta(false);
    }, 600);
  }
  useEffect(() => {
    if (!nuovo || (capitolo === 1 && passi === 1)) return;
    const cambio = primoAccordo();
    const note = passi === livelliTappa(capitolo).length ? [0, 1, 2, 3, 4, 5, 6] : [passi - 1, passi, passi + 1];
    const eventi = note.map((n, i) => setTimeout(() => campana(n, cambio), 150 + i * 125));
    return () => eventi.forEach(clearTimeout);
  }, [capitolo, nuovo, passi]);
  return (
    <div className="vi-scena" data-capitolo={capitolo} data-passi={passi}>
      <svg viewBox="0 136 375 460" preserveAspectRatio="xMidYMid meet">
        <Cielo />
        {capitolo === 1 ? (
          <>
            <Luna passi={passi} nuovo={nuovo} pulsa={pulsa} />
            <g aria-hidden="true">
              <path d="M101 516L120 553L120 568L81 574L58 556L67 517Z" fill={purple} />
              <path d="M67 517L83 567L48 545L38 518Z" fill="#432b71" />
              <path d="M13 519L149 513L131 525L31 528Z" fill={passi ? lilac : fire} />
              <path d="M224 475L349 451L329 471L239 486Z" fill={passi === 1 ? fire : purple} />
              <path d="M239 486L329 471L282 523L262 517Z" fill="#382157" />
              <path d="M239 486L273 480L282 523L262 517Z" fill={purple} />
              {passi > 1 && (
                <path transform={'translate(' + x + ' ' + y + ')'} d="M-39 0H43L8 9H-24Z" fill={fire} />
              )}
              {passi > 0 ? (
                <>
                  <Astro x={72} y={474} r={12} color={gold} />
                  <Astro x={99} y={482} r={8} color={gold} />
                  <Astro x={48} y={486} r={7} color={gold} />
                </>
              ) : (
                <>
                  <Astro x={267} y={426} r={9} />
                  <Astro x={310} y={419} r={15} color={gold} />
                </>
              )}
            </g>
            <g
              transform={'translate(' + x + ' ' + y + ')'}
              onClick={
                entra ??
                (() => {
                  suona('cip');
                  pulsa(6);
                })
              }
              style={{ cursor: 'pointer' }}
            >
              <g className={nuovo ? (passi === 1 ? 'vi-attraversa' : 'vi-balzo') : ''}>
                <svg x={-w / 2} y={(-w * 240) / 260} width={w} height={(w * 240) / 260} overflow="visible">
                  <Micio
                    sguardo={guarda ?? (passi === 1 || passi === 2 ? -1 : 1)}
                    salta={esulta}
                    posa={esulta || passi === 5 ? 'evviva' : nuovo ? 'complice' : 'riposo'}
                    inGiro
                  />
                </svg>
                <rect x={-w / 2} y={-w * 0.9} width={w} height={w * 0.9} fill="transparent" />
              </g>
            </g>
            <svg x={passi ? 106 : 124} y={passi ? 475 : 476} width="38" height="40" overflow="visible">
              <Passero tono={passi ? 2 : 0} verso={-1} />
            </svg>
          </>
        ) : (
          <Luogo n={capitolo} k={passi} nuovo={nuovo} entra={entra} />
        )}
      </svg>
    </div>
  );
}
