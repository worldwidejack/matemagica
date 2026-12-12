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
      <ellipse cx="92" cy="248" rx="50" ry="5" fill="#8f2943" />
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
        <linearGradient id="nt-twilight" x2="0" y2="1">
          <stop stopColor="#0d1f4b" stopOpacity="0" />
          <stop offset=".58" stopColor="#25569b" />
          <stop offset="1" stopColor="#499799" />
        </linearGradient>
        <path id="nt-etoile" d="M0 -15Q1 -1 10 0Q1 1 0 15Q-1 1 -10 0Q-1 -1 0 -15" />
        <pattern id="nt-coppi" width="17" height="14" patternUnits="userSpaceOnUse" patternTransform="skewX(-29)">
          <path d="M1 0H15V13H1Z" fill="#d74d39" />
          <path d="M1 0H5V12H1Z" fill="#ff8151" />
          <path d="M1 12H16" stroke="#912741" strokeWidth="2" />
        </pattern>
      </defs>
      <path fill="url(#nt-twilight)" d="M-420 0H810V305H-420Z" />
      <g fill="#ffedbf">
        {Array.from({ length: 51 }, (_, i) => (
          <circle
            key={i}
            cx={((i * 1931) % 581) - 83}
            cy={(i * 883) % 234}
            r={i % 4 === 0 ? 1.4 : 0.75}
            opacity={0.35 + (i % 7) * 0.1}
          />
        ))}
        <use href="#nt-etoile" x="42" y="24" />
        <use href="#nt-etoile" transform="translate(114 39) scale(.52)" />
        <use href="#nt-etoile" transform="translate(368 107) scale(.64)" />
        <use href="#nt-etoile" transform="translate(359 189) scale(.38)" />
        <path d="M-105 146Q23 70 84 52Q14 78 -105 146M313 234Q384 165 473 161Q387 167 313 234" opacity=".56" />
      </g>
      <path
        d="M-200 232Q-68 228 15 195Q54 181 110 198Q56 194 -30 228M244 257Q301 219 323 221Q382 212 492 166Q436 213 370 229L248 268"
        fill="#9adac2"
        opacity=".73"
      />
      <path
        fill="#216082"
        d="M-290 258L-62 190L-8 230L32 205L108 265L212 225L234 247L273 218L305 234L331 204L367 223L393 184L600 264V310H-290Z"
      />
      <path
        fill="#1e3b72"
        d="M-310 238L40 206L131 292L160 259L189 271L249 235L290 265L362 230L408 262L585 180V325H-310Z"
      />
      <g transform="translate(326 212) rotate(7)">
        <path d="M0 0L32 -3L37 78H-3Z" fill="#142858" />
        <path d="M0 0L13 2L8 78H-5Z" fill="#ca563e" />
        <path d="M-7 1L12 -30L37 -3Z" fill="#15294e" />
        <path d="M-6 1L12 -30L10 -1Z" fill="#ff974a" />
        <path d="M12 -29V-44M2 -37H25" stroke="#ffc561" strokeWidth="1.7" />
        <path d="M27 -37L21 -40V-34Z" fill="#ffc561" />
        <circle cx="22" cy="13" r="8" fill="#ffc661" />
        <path d="M22 7V14L27 12" stroke="#14234d" fill="none" strokeWidth="1.4" />
        <path d="M19 29h5v9h-5M4 13h3v8H4" fill="#ffd46a" />
      </g>
      <path
        fill="#081933"
        d="M-520 302L-60 247L43 271L126 266L186 287L236 253L277 279L368 233L520 263L780 325H-520Z"
      />
      <path d="M260 288L368 228L456 248L367 237Z" fill="#f37649" />
      <path d="M356 252l19-5v12l-19 6M226 267h8v9h-8M-5 225H6V258H-5" fill="#ffbf51" />
      <path d="M197 273L235 250L275 276L235 256Z" fill="#fd9756" />
      <path
        d="M-354 249L-290 181L-221 234L-138 196L-77 252L-391 260Z M427 249L522 185L572 215L659 182L784 303H432Z"
        fill="#11234a"
      />
      <path
        d="M-298 195L-282 200V215L-298 211ZM-147 214H-137V234H-147ZM520 209h18v10h-18M550 228h13v13h-13"
        fill="#ffa851"
      />
      <path d="M365 247v17" stroke="#051934" strokeWidth="3" />
    </>
  );
});

export function Osservatorio({ meta, umore, x }: { meta: number; umore: Umore; x?: number }) {
  return (
    <svg className="nt-veduta" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <Lontano />
      <g className={'nt-astro ' + (umore === 'centro' || umore === 'bis' ? 'nt-acceso' : '')}>
        <circle cx="248" cy="122" r="106" fill="none" stroke="#ffca65" strokeWidth=".8" opacity=".78" />
        <circle cx="248" cy="122" r="98" fill="#ef8f38" />
        <circle cx="250" cy="119" r="96" fill="#ffcf60" />
        <path fill="#ffe998" d="M156 105A95 95 0 0 1 335 78Q258 -18 156 105" />
        <g fill="none" stroke="#fff0bd">
          <path
            d="M330 63C452 -3 393 98 296 159C224 204 128 223 142 191"
            transform="translate(3 5)"
            strokeWidth="1.3"
          />
          <path d="M151 172Q204 249 326 169" strokeWidth="1.2" opacity=".45" />
        </g>
        <g fill="#fff5c8">
          <use href="#nt-etoile" x="329" y="55" />
          <use href="#nt-etoile" transform="translate(185 190) scale(.87)" />
          <use href="#nt-etoile" transform="translate(309 188) scale(.54)" />
        </g>
        <text x="248" y="81" fontSize="12" fontWeight="950" textAnchor="middle" fill="#543224" letterSpacing="2.3">
          ARRIVA A
        </text>
        <text
          className="nt-cible"
          x="247"
          y="156"
          fontSize={meta >= 100 ? 81 : 98}
          textAnchor="middle"
          letterSpacing="-4"
          fill="#0d1a37"
        >
          {meta}
        </text>
      </g>
      <path d="M-420 239L136 247L220 291L-420 316Z" fill="#a22f3d" />
      <path d="M-420 235L137 243L207 285L-420 297Z" fill="url(#nt-coppi)" />
      <path d="M-420 231L139 241L209 283L136 250L-420 240Z" fill="#ff9a54" />
      <path d="M46 238L140 240L147 249L42 248Z" fill="#ffbd61" />
      <path d="M40 248L147 249L145 254L41 253Z" fill="#85203f" />
      <g transform="translate(-79 178)">
        <path d="M0 66V5L35 2L38 65Z" fill="#122245" />
        <path d="M30 4L34 4V65H27Z" fill="#ab3540" />
        <path d="M-7 12L43 9L40 -3L-9 0Z" fill="#ea613f" />
        <path d="M-9 0L42 -2L43 2L-10 4Z" fill="#ffb751" />
        <path d="M3 -12Q-28 -49 25 -63Q71 -83 88 -99Q70 -76 24 -57Q-14 -39 3 -12" fill="#9adac2" opacity=".57" />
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
