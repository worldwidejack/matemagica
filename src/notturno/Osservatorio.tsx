import { memo, useState } from 'react';
import { suona } from '@/audio/sfx';

export type Umore = 'attesa' | 'pensa' | 'dubbio' | 'aiuto' | 'centro' | 'bis' | 'conta';

function Passero() {
  return (
    <g className="nt-piuma">
      <path d="M-5 -6v7h-5m13-7v7h-5" stroke="#15132d" strokeWidth="2" fill="none" />
      <path
        fill="#f95330"
        d="M-16 -23Q-17 -33 -7 -36L-9 -43L-2 -37L0 -43L2 -35Q10 -33 15 -18L31 -20L23 -14L29 -10L13 -11Q8 -1 -4 -3Q-19 -5 -16 -23"
      />
      <path fill="#fff1c8" d="M-15 -18Q-1 -23 3 -6C-5 0 -18 -6 -15 -18" />
      <path fill="#ac2537" d="M1 -26Q10 -17 22 -17Q1 -9 1 -26" />
      <path fill="#f7a339" d="M-14 -26L-25 -22L-14 -20" />
      <circle cx="-8" cy="-27" r="4.3" fill="#fff1c8" />
      <circle cx="-9.2" cy="-27" r="2.7" fill="#0b122c" />
    </g>
  );
}

// Perno sotto il mento. Le orecchie e le pupille hanno tempi indipendenti.
// Il passero cambia appoggio solo dopo la seconda soluzione.
function Gatto({ umore, x }: { umore: Umore; x?: number }) {
  const bene = umore === 'centro',
    bis = umore === 'bis',
    oops = umore === 'dubbio';
  const giu = x !== undefined || umore === 'conta';
  const dx = bis ? 0 : oops ? -4 : giu ? (x ?? 0) * 5 : 6;
  const dy = bis ? -8 : oops ? 5 : giu ? 6 : -3;
  const [colpetto, salta] = useState(0);
  return (
    <g
      className={'nt-gatto nt-' + umore}
      fill="#070e21"
      onClick={() => {
        salta(colpetto + 1);
        suona('cip');
      }}
    >
      <ellipse cx="92" cy="248" rx="50" ry="5" fill="var(--vi-aubergine)" />
      <g key={colpetto} className={colpetto ? 'nt-solletico' : ''}>
        <g className="nt-salto">
          <g className="nt-coda">
            <path
              d="M86 236C57 256 4 232 21 199C27 188 38 192 35 200"
              fill="none"
              stroke="#070e21"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path d="M73 246Q10 248 18 204Q18 238 73 246" fill="#17437b" />
          </g>
          <path d="M92 159C90 181 59 186 54 217C48 246 69 249 91 245L130 245Q125 222 127 195L124 156Z" />
          <path d="M92 182Q66 210 66 231Q48 213 92 182M121 190L126 222L126 193Z" fill="#16386e" />
          <path d="M89 210Q96 218 95 241M113 210L113 240" fill="none" stroke="#18345b" strokeWidth="2" />
          <path d="M89 242Q94 231 110 236Q119 229 131 239C139 253 122 250 112 248Q80 252 89 242" />
          <path d="M99 243l-1 6m5 -6v6m17 -6v5m5 -4v4" stroke="#1b4778" strokeWidth="1.7" />
          <g className="nt-seta">
            <path fill="#a92738" d="M91 180Q64 174 36 198L38 187L19 190Q53 162 89 173" />
            <path fill="#fa552f" d="M92 179C46 178 54 146 5 162L19 169L9 181Q40 160 60 180Q70 186 92 179" />
          </g>
          <path fill="#fa552f" d="M84 165L129 166L125 184Q108 191 80 179Z" />
          <path fill="#cc3031" d="M85 169L130 163L128 175Q99 182 85 169" />
          <path fill="#ffb438" d="M112 187l7-5 5 6-7 11Z" />
          <path fill="#fff5c3" d="M112 187l7-5-2 17Z" />
          <g className="nt-menton" style={{ rotate: (bis ? -8 : oops ? 10 : giu ? 6 + dx : -5) + 'deg' }}>
            <g className="nt-tete">
              <g className="nt-oreille">
                <path d="M48 124Q24 103 25 48Q57 69 83 92Z" />
                <path d="M46 109L31 62L69 92Z" fill="#19508a" />
              </g>
              <g className="nt-oreille-d">
                <path d="M108 87Q126 67 156 53L149 120Z" />
                <path d="M120 88L151 64L140 107Z" fill="#19508a" />
              </g>
              <path d="M35 119C43 63 137 59 151 115L163 124L153 124L161 134L151 132C144 169 111 182 76 170Q45 164 35 140L22 144L30 132L16 129Z" />
              <path d="M45 103Q70 62 119 83C92 77 91 94 74 90Q60 89 45 103" fill="#193e77" />
              <path
                d={
                  oops
                    ? 'M55 103Q75 100 82 90Q80 102 55 103M112 91Q130 100 138 97Q121 104 112 91'
                    : 'M56 103Q63 91 81 94Q67 96 56 103M109 93Q124 84 135 97Q123 91 109 93'
                }
                fill="#f6ecd2"
              />
              {[77, 121].map((cx, i) => (
                <g key={cx} transform={'translate(' + cx + ' ' + (i ? 119 : 123) + ') rotate(-7)'}>
                  {bene && i === 0 ? (
                    <path d="M-20 1Q-1 -24 18 2Q1 -7 -20 1" fill="#ffc638" />
                  ) : (
                    <g className="nt-oeil">
                      <ellipse rx={i ? 16 : 19} ry={oops ? 18 : 22} fill="#ffcd49" />
                      <g style={{ translate: dx + 'px ' + dy + 'px' }} className="nt-pupille">
                        <ellipse rx={oops ? 5 : 8.6} ry={bis ? 12 : giu ? 14 : 16.5} />
                        <circle cx="3" cy="-8" r="2.55" fill="#fff6d3" />
                      </g>
                    </g>
                  )}
                </g>
              ))}
              <path d="M94 136L107 135L101 142Z" fill="#fff2cf" />
              {oops || bis ? (
                <ellipse cx="102" cy="150" rx="4" ry="5.5" fill="#ff8e63" />
              ) : (
                <>
                  {bene && <path d="M92 145Q100 163 112 144Z" fill="#ed6145" />}
                  <path
                    d="M90 145Q96 151 101 141Q109 150 114 142"
                    stroke="#fff1cf"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                  />
                </>
              )}
              <path
                d="M59 137Q34 128 7 134Q25 124 59 137M56 143Q24 142 6 155Q22 138 56 143M133 132Q154 116 180 118Q162 119 133 132M136 139Q161 128 182 137Q160 132 136 139"
                fill="#fff4d8"
              />
            </g>
          </g>
        </g>
        {bis && (
          <g transform="translate(80 80) rotate(-8) scale(.93)">
            <Passero />
          </g>
        )}
      </g>
    </g>
  );
}

const Lontano = memo(function Lontano() {
  return (
    <>
      <defs>
        <path id="nt-etoile" d="M0 -15Q1 -1 10 0Q1 1 0 15Q-1 1 -10 0Q-1 -1 0 -15" />
      </defs>
      <g fill="var(--vi-milk)">
        {Array.from({ length: 51 }, (_, i) => (
          <circle key={i} cx={((i * 1931) % 581) - 83} cy={(i * 883) % 234}
            r={i % 4 === 0 ? 1.4 : 0.75} opacity={0.35 + (i % 7) * 0.1} />
        ))}
        <use href="#nt-etoile" x="30" y="21" />
        <use href="#nt-etoile" transform="translate(114 39) scale(.52)" />
        <use href="#nt-etoile" transform="translate(368 107) scale(.64)" />
        <use href="#nt-etoile" transform="translate(359 189) scale(.38)" />
      </g>
      <g transform="rotate(-16 88 159)">
        <path d="M-19 159A107 107 0 0 1 195 159" fill="var(--vi-lilac)" />
        <path d="M-16 171H192A104 104 0 0 1 -16 171" fill="var(--vi-purple)" />
        <ellipse cx="88" cy="170" rx="188" ry="48" stroke="var(--vi-milk)" fill="none" />
        <circle cx="-22" cy="209" r="7" fill="var(--vi-fire)" />
      </g>
      <path d="M-24 245L165 244L126 277L73 269Z" fill="var(--vi-purple)" />
      <path d="M-24 245L174 241L154 254L22 256Z" fill="var(--vi-fire)" />
      <path d="M182 257L290 235L273 250L202 264Z" fill="var(--vi-lilac)" />
      <path d="M202 264L273 250L236 284Z" fill="var(--vi-purple)" />
    </>
  );
});

// Le due stelle riprendono i segni dell’archivio.
export function Osservatorio({ meta, umore, x, luci = 0 }: {
  meta: number; umore: Umore; x?: number; luci?: number;
}) {
  return (
    <svg className="nt-veduta" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <Lontano />
      <g className={'nt-astro ' + (umore === 'centro' || umore === 'bis' ? 'nt-acceso' : '')}>
        <g transform="rotate(-15 251 122)">
          <path d="M171 177A100 100 0 1 1 331 177Z" fill="var(--vi-gold)" />
          <path d="M177 192H325Q251 259 177 192" fill="var(--vi-fire)" />
          <path d="M184 47Q240 -13 313 38Q236 7 184 47" fill="var(--vi-milk)" opacity=".55"/>
          <path d="M75 186H440" stroke="var(--vi-milk)" strokeWidth="1.5" />
          {[0, 1].map((i) => (
            <g key={i} transform={'translate(' + (215 + i * 70) + ' 185)'}>
              <circle r="11" fill={i < luci ? 'var(--vi-milk)' : 'var(--vi-ink)'} stroke="var(--vi-milk)" strokeWidth="2"/>
              <use href="#nt-etoile" transform="scale(.6)" fill={i < luci ? 'var(--vi-fire)' : 'var(--vi-lilac)'}/>
            </g>
          ))}
        </g>
        <use href="#nt-etoile" x="339" y="58" fill="var(--vi-milk)" />
        <text x="248" y="73" fontSize="14" fontWeight="950" textAnchor="middle" fill="var(--vi-ink)" letterSpacing="2.3">
          ARRIVA A
        </text>
        <text className="nt-cible" x="247" y="149" fontSize={meta >= 100 ? 81 : 95}
          textAnchor="middle" letterSpacing="-4" fill="var(--vi-ink)">
          {meta}
        </text>
      </g>
      <Gatto umore={umore} x={x} />
      {umore !== 'bis' && (
        <g transform="translate(233 252) scale(.8)">
          <Passero />
        </g>
      )}
    </svg>
  );
}
