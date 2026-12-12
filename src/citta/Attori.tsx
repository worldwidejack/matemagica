import { useEffect, useRef } from 'react';

export type Posa = 'riposo'|'saluto'|'chiude'|'conta'|'indica'|'occhi'|'oops'|'complice'|'evviva'|'dirige';

const nero='#08091b';
function Zampa({x,y,angolo=0,palmo=true}:{x:number;y:number;angolo?:number;palmo?:boolean}){
  return <g transform={`translate(${x} ${y}) rotate(${angolo})`}>
    <path d="M-15 1C-24 -6 -17 -16 -12 -15C-10 -25 2 -23 3 -17C10 -22 18 -15 15 -8C24 -6 22 4 14 9C10 22 -12 20 -15 1" stroke="#17417b" strokeWidth="2.4"/>
    {palmo?<g fill="#ff957e">
      <path d="M-9 5Q-4 -9 3 -4Q17 10 5 10Q-11 13 -9 5"/>
      <circle cx="-11" cy="-7" r="3.3"/><circle cx="-4" cy="-13" r="3.8"/><circle cx="7" cy="-10" r="3.4"/><circle cx="14" cy="-2" r="3"/>
    </g>:<path d="M-9 -16l1 7 M4 -17l-2 8" stroke="#3373bf" strokeWidth="2.7"/>}
  </g>;
}

// Disegni delle zampe davanti al muso. Le pose cambiano a scatto, mentre
// il fazzoletto e la coda continuano a seguire il vento.
function Gesto({posa}:{posa:Posa}){
  const braccio={fill:'none',stroke:nero,strokeWidth:19,strokeLinecap:'round'} as const;
  if(posa==='saluto'||posa==='indica'||posa==='complice')return <g className={'zampa-'+posa}>
    <path d="M151 165Q189 205 216 145" {...braccio}/>
    <Zampa x={217} y={141} angolo={posa==='indica'?64:24} palmo={posa!=='indica'}/>
    {posa==='indica'&&<path d="M223 133Q251 116 251 128Q252 135 229 144" stroke="#164077" strokeWidth="2"/>}
  </g>;
  if(posa==='conta'||posa==='oops')return <>
    <path d="M114 166Q93 198 139 147" {...braccio}/><Zampa x={139} y={147} palmo={false}/>
  </>;
  if(posa==='occhi'||posa==='evviva'){
    const su=posa==='evviva';
    return <g className={su?'zampe-festa':'zampe-paura'}>
      <path d={su?'M118 165 Q72 198 49 134 M153 165Q183 197 218 123':'M115 168Q70 189 87 130M152 168Q200 188 187 130'} {...braccio}/>
      <Zampa x={su?46:87} y={127} angolo={su?-41:14} palmo={su}/>
      <Zampa x={su?220:187} y={su?116:127} angolo={su?31:-15} palmo={su}/>
    </g>;
  }
  if(posa==='dirige')return <>
    <g className="bacchetta">
      <path d="M155 168Q203 205 218 152" {...braccio}/>
      <path d="M218 161L256 36" stroke="#ffd544" strokeWidth="5" strokeLinecap="round"/>
      <path d="M256 14L261 30L277 36L261 41L256 57L250 41L234 36L250 31Z" fill="#ffffcd"/>
      <Zampa x={216} y={154} palmo={false}/>
    </g>
    <g className="tempo-sinistro"><path d="M116 170Q84 197 56 152" {...braccio}/><Zampa x={54} y={148} angolo={-36}/></g>
  </>;
  return null;
}

/** Il gatto si regge sulle zampe, la testa compensa il rollio della freccia.
 * Il vento muove indipendentemente i due lembi e la coda. */
export function Micio({ inclinazione = 0, sguardo = 0, umore = 'attento', salta = false, posa = 'riposo', busto = false, ospite = false, inGiro = false }: {
  inclinazione?: number; sguardo?: number; umore?: 'attento'|'felice'|'sorpreso'; salta?: boolean; posa?:Posa; busto?:boolean; ospite?:boolean; inGiro?:boolean
}) {
  const pensa = inGiro && (posa==='conta'||posa==='oops');
  const entrambe = inGiro && (posa==='occhi'||posa==='evviva'||posa==='dirige');
  const sinistra = pensa || entrambe;
  const destra = entrambe || (inGiro && (posa==='complice'||posa==='saluto'||posa==='indica'));
  const coda = useRef<SVGPathElement>(null);
  const seta = useRef<SVGPathElement>(null);
  const orecchio = useRef<SVGGElement>(null);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let id = 0;
    let ultimo = 0;
    const disegna = (ms: number) => {
      if (!media.matches && ms - ultimo > 42) {
        // Il gatto si raccoglie per pensare. Il vento torna al cambio di posa.
        if (pensa) return;
        const t = ms / (inGiro ? 810 : 550);
        const a = Math.sin(t), b = Math.cos(t), c = Math.sin(t * 3);
        coda.current?.setAttribute('d',`M122 219 C67 251 27 203 ${41+11*b} ${170+15*a} S${69+9*a} ${152+3*b} ${49+16*b} ${132+24*a}`);
        seta.current?.setAttribute('d',`M123 148 C96 178 75 ${122+13*c} 39 ${164+13*b} Q42 ${150+13*b} 52 ${145+14*b} L30 ${141+13*b} C76 ${104+13*c} 91 157 123 142Z`);
        const tic = Math.max(0, Math.sin(t * 1.4) - .85);
        orecchio.current?.setAttribute('transform',`rotate(${-tic * 85} 91 73)`);
        ultimo = ms;
      }
      if (!media.matches) id = requestAnimationFrame(disegna);
    };
    const avvia = () => { cancelAnimationFrame(id); disegna(performance.now()); };
    avvia();
    media.addEventListener('change', avvia);
    return () => { cancelAnimationFrame(id); media.removeEventListener('change', avvia); };
  }, [pensa,inGiro]);
  const chiude=posa==='chiude';
  const oops=posa==='oops', occhi=posa==='occhi', festa=posa==='evviva';
  const felice = umore === 'felice'||chiude;
  const sorpreso = umore === 'sorpreso'||occhi;
  const ink = '#08091b', blu = '#124d98', panna = '#fff2cd';
  return <svg viewBox={busto?'18 -13 244 208':'0 0 260 240'} className={'micione posa-'+posa + (salta ? ' balzo' : '')} overflow="visible" fill={ink} aria-hidden="true">
    <g className="m-corpo" style={{ transform: 'rotate('+ (-inclinazione * .72) +'deg)' }}>
      <path ref={coda} d="M122 219 C67 251 27 203 44 179 S70 150 56 127" fill="none" stroke={ink} strokeWidth="17" strokeLinecap="round"/>
      <path d="M122 131C132 161 89 161 90 207C87 236 126 237 151 229C176 231 164 203 159 181Q151 149 161 123Z"/>
      <path fill={blu} d="M124 147 Q90 190 104 217Q80 193 124 147 M149 143 Q135 177 155 201 Q151 180 153 148Z"/>
      {sinistra
        ? <path d="M114 204Q88 181 89 215Q88 233 116 232" stroke="#1b386a" strokeWidth="2.2"/>
        : <path d="M116 185Q124 202 121 227" fill="none" stroke="#1b386a" strokeWidth="2.2"/>}
      {destra
        ? <path d="M148 204Q174 181 174 215Q175 233 147 232" stroke="#1b386a" strokeWidth="2.2"/>
        : <path d="M154 187Q159 214 159 229" fill="none" stroke="#1b386a" strokeWidth="2.2"/>}
      {!entrambe && <path d="M139 185Q135 216 135 229" fill="none" stroke={ink} strokeWidth="14"/>}
      <g className="m-foulard">
        <path d="M118 140Q90 148 72 185L93 174L95 185Q98 161 130 153Z" fill="#b8233d"/>
        <path ref={seta} d="M123 148 C96 178 75 122 39 164Q42 150 52 145L30 141C76 104 91 157 123 142Z" fill="#ff4934"/>
        <path d="M116 134 Q147 141 159 131 L159 149 Q144 160 112 149Z" fill="#fc4229"/>
        <path d="M110 139Q116 135 123 144L118 154Q104 154 110 139" fill="#e42c24"/>
        <path d="M150 152l6 8-7 11-7-10Z" fill="#ffb132"/>
        <path d="M149 154l-1 12-4-5Z" fill="#ffed88"/>
      </g>
      <g style={{transform: 'rotate('+ (-inclinazione*.45 + sguardo*6) +'deg)', transformOrigin:'136px 134px',transition:'transform .42s cubic-bezier(.15,1.7,.3,1)'}}>
        <g className="m-testa">
          <g transform={oops||chiude?"rotate(-40 91 73)":undefined}><g ref={orecchio}>
            <path d="M81 86 Q59 58 61 8Q97 23 119 61Z"/>
            <path fill={blu} d="M82 76Q64 41 65 15L99 59Z"/>
          </g>
          </g><g transform={oops||chiude?"rotate(42 174 68)":undefined}><path d="M155 51 Q175 21 203 6Q210 54 192 82Z"/>
          <path d="M173 54L200 14Q202 55 189 72Z" fill={blu}/>
          </g><path d="M76 90C77 60 107 41 140 42C179 42 195 62 199 92L209 105L198 104L204 114L194 112C185 140 154 147 130 145C103 145 79 133 74 115L61 117L70 106L58 103Q70 98 76 90Z"/>
          <path d="M78 83C96 27 178 37 191 74Q170 49 145 59C112 70 123 40 78 83" fill={blu}/>
          <g fill={panna} transform={occhi?'translate(0 -11)':oops?'translate(0 6)':undefined}>
            <path d="M89 79 Q96 60 115 68 Q100 69 89 79"/>
            <path d="M153 67 Q170 55 181 71 Q168 63 153 67"/>
          </g>
          {[113,168].map((x,i)=><g key={x} transform={'translate('+x+' 96) rotate('+ (i?-6:-10) +')'}>
            {festa ? <><ellipse rx="23" ry="25" fill="#ffdb29"/><path d="M0 -23L5 -6L20 0L6 5L0 22L-6 6L-19 0L-5 -6Z"/><circle cx="10" cy="-14" r="4" fill="white"/></> :
              oops ? <><path d="M-20 -2Q0 -7 20 -2Q16 17 0 16Q-15 17 -20 -2" fill="#ffe337"/><ellipse cx="-3" cy="5" rx="6" ry="10"/></> :
              felice || (posa==='complice'&&i===0) ? <path d="M-17 4Q-4 -28 17 2Q-2 -10 -17 4" fill="#ffe135"/> :
              <g className="m-oeil">
                <ellipse rx={occhi?24:i?17:20} ry={occhi?29:sorpreso?26:23} fill="#ffdb29"/>
                <ellipse rx={sorpreso?5:8} ry={occhi?9:18.5} cx={sguardo*5+2} cy={sorpreso?-2:busto||(inGiro&&sguardo!==0)?4:1} style={{transition:inGiro?'cx 83ms, cy 83ms':'cx .2s'}}/>
                <circle cx={sguardo*5+4} cy="-9" r="2.15" fill={panna}/>
              </g>}
          </g>)}
          <path d="M135 111Q142 108 150 111L143 118Q140 118 135 111" fill={panna}/>
          {sorpreso ? <ellipse cx="142" cy="126" rx={occhi?9:4} ry={occhi?10:5} fill="#fa7660"/> : <>
            {((felice&&!chiude)||festa||posa==='saluto'||posa==='complice') && <path d="M132 123 Q143 146 154 122Q147 125 142 120Z" fill="#f37164"/>}
            <path d="M130 121Q135 129 142 118Q149 127 155 119" stroke={panna} strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          </>}
          {occhi?<path d="M96 112L17 94M93 118L19 128M182 110L252 88M183 118L255 122" stroke={panna} strokeWidth="3"/>:<path d="M94 111Q55 95 36 100Q54 91 94 111M91 117Q59 111 42 119 Q53 108 91 117M182 109Q216 88 236 93Q215 94 182 109M186 115Q217 103 233 111 Q216 109 186 115" fill={panna}/> }
          {ospite&&<g transform="translate(101 -17)">
            <g className="tra-le-orecchie"><svg width="61" height="64" overflow="visible"><Passero verso={-1} tono={inGiro?0:1}/></svg></g>
          </g>}
        </g>
      </g>
    </g>
    <Gesto posa={posa}/>
    {salta && posa==='riposo' && <g className="zampette">
      <path d="M125 162Q112 192 82 176 M153 158Q166 181 189 156" stroke={ink} strokeWidth="15" fill="none" strokeLinecap="round"/>
      {[81,190].map((x,i)=><g key={x} transform={'translate('+x+' '+(i?153:171)+')'}>
        <path d="M-11 0 Q-17 -9 -9 -11Q-6 -19 0 -12Q6 -16 8 -8Q17 -8 11 2L5 9Q-6 15 -11 0"/>
        <ellipse rx="5.6" ry="5" fill="#fd9675"/><circle cx="-7" cy="-7" r="2" fill="#fd9675"/><circle cy="-10" r="2" fill="#fd9675"/><circle cx="6" cy="-6" r="2" fill="#fd9675"/>
      </g>)}
    </g>}
    {[sinistra?108:116,destra?154:145].map((x,i)=><g key={x} transform={'translate('+x+' 230)'}>
      <path d="M-13 3C-18 -14 14 -13 14 2Q14 9 2 9Q-14 10 -13 3"/>
      <path d="M4 -2q4 2 2 9M-2 0q3 1 1 7" stroke={i?blu:'#3863a1'} strokeWidth="1.6" fill="none"/>
    </g>)}
  </svg>;
}

const piume = [
  ['#fb4a32','#b82442','#ff9e22'], ['#1dd1c4','#156281','#ffd341'],
  ['#ffb81c','#ea5530','#ff6736'], ['#b490fe','#6738bf','#ffac32'],
  ['#fb79a3','#be2f60','#ffd451'],
] as const;

/** Uccellini con il numero sul petto, inclinati verso il centro della scena. */
export function Passero({ tono = 0, verso = 1, n }: { tono?: number; verso?: number; n?: number }) {
  const [colore,ala,becco] = piume[tono % piume.length]!;
  return <svg viewBox="0 0 100 105" className="passero" overflow="visible" aria-hidden>
    <g transform={verso === -1?'translate(100 0) scale(-1 1)':undefined}>
      <g className="p-piedi" stroke="#201837" strokeLinecap="round" fill="none" strokeWidth="3.3">
        <path d="M45 87v14h6m10-15 1 15h6"/>
      </g>
      <g className="p-salto">
        <path fill={ala} d="M27 81Q11 75 1 49L16 56 9 43Q24 47 35 64Z"/>
        <path fill="#161438" d="M71 30L98 37 68 48Z"/>
        <path fill={becco} d="M72 27L98 37 72 38Z"/>
        <path fill={colore} d="M18 57C22 23 43 12 60 15C89 16 93 55 84 73C75 102 7 98 18 57"/>
        <path d="M48 22Q29 19 29 5L47 14 42 2Q57 3 56 20" fill={colore}/>
        <path d="M34 79C25 56 48 43 68 46C86 47 89 69 79 81C67 95 43 91 34 79Z" fill="#ffefce"/>
        <path fill={ala} d="M30 50 Q8 54 14 81Q36 74 36 59Z" className="p-ala"/>
        <ellipse cx="63" cy="31" rx="9" ry="11" fill="#fff5df"/>
        <ellipse cx="66" cy="32" rx="5.6" ry="7.5" fill="#10132b"/>
        <circle cx="68" cy="30" r="1.7" fill="white"/>
        <path fill={ala} d="M51 25Q54 14 67 19 Q56 18 51 25"/>
      </g>
    </g>
    {n!==undefined && <text x={verso===-1?41:59} y="79" fontFamily="var(--font-display)" fontWeight="835" fontSize={n>=10?30:37} textAnchor="middle" fill="#161330">{n}</text>}
  </svg>;
}

export function Freccia() {
  return <svg className="segnavento" viewBox="0 0 360 44" aria-hidden overflow="visible">
    <path d="M0 5L51 13L69 22L50 32L0 40L14 22Z" fill="#0b1737"/>
    <path d="M9 10L47 15L54 21L19 20Z" fill="#19787d"/>
    <path d="M18 21H319L304 3 360 22 304 42 318 27H18Z" fill="#0c1530"/>
    <path d="M15 19L317 18 309 6 355 22H16Z" fill="#ffd460"/>
    <path d="M45 27H316L312 32H48Z" fill="#a02a2b"/>
    <circle cx="180" cy="23" r="16" stroke="#111732" strokeWidth="4" fill="#c3462c"/>
    <circle cx="180" cy="23" r="11" fill="#ffb728"/>
    <path d="M170 24Q172 12 184 14L179 22Z" fill="#fff5bf"/>
    <path d="M180 11L182 20 192 23 182 25 180 34 177 25 169 23 177 20Z" fill="#52203b"/>
  </svg>;
}
