import { Micio } from '@/citta/Attori';

// Le quattro prove diventano il pentagramma dell'isola. Le note
// rimangono in primo piano e colorano il disco quando vengono suonate.
export function SpartitoIsola({ isola, note }: { isola: number; note: boolean[] }) {
  const brani = ['var(--vi-lilac)', 'var(--vi-gold)', 'var(--vi-fire)'];
  return <>
    <svg aria-hidden className="disco" viewBox="0 0 360 400">
      <g transform={'rotate(' + [-18, 12, -9][isola] + ' 180 190)'}>
        <path d="M37 180A143 143 0 0 1 323 180Z" fill={brani[isola]}/>
        <path d="M38 207H322A142 142 0 0 1 38 207Z" fill="var(--vi-purple)"/>
        <ellipse cx="180" cy="189" rx="237" ry="76" stroke="var(--vi-milk)" fill="none"/>
        {Array.from({length:5}, (_,i) =>
          <path key={i} d={'M-140 ' + (184+i*5) + 'H510'} stroke="var(--vi-milk)" opacity=".72"/>)}
        {note.map((ok,i) =>
          <g key={i} transform={'translate(' + (116+i*44) +' '+ [198,192,195,186][i] + ')'}
            fill={ok?'var(--vi-gold)':'var(--vi-ink)'} stroke="var(--vi-milk)">
            <ellipse rx="7" ry="5" transform="rotate(-20)" />
            <path d="M6 -2V-24" strokeWidth="2"/>
          </g>)}
        {isola===0 && <path d="M70 168L155 100L172 130L242 67L282 160Z" fill="var(--vi-purple)" opacity=".55"/>}
        {isola===1 && [0,1,2,3,4,5,6].map(i=><path key={i} d={'M'+ (126+i*17) +' 83V171'} stroke="var(--vi-fire)" strokeWidth={4+i}/>)}
        {isola===2 && [0,1,2,3].map(i=><path key={i} d={'M'+ (113+i*31) +' '+(i%2?108:77)+'h31v31h-31Z'} fill="var(--vi-ink)"/>)}
      </g>
      <path d="M90 375L257 360L211 386L142 391Z" fill="var(--vi-purple)"/>
      <path d="M90 375L257 360L248 374L104 384Z" fill="var(--vi-fire)"/>
      <path d="M35 44Q37 60 49 61Q37 62 35 80Q34 62 21 61Q34 60 35 44M317 313Q318 328 330 329Q318 330 317 346Q316 330 304 329Q316 328 317 313" fill="var(--vi-milk)"/>
    </svg>
    <div className="maestrino"><Micio posa="dirige" sguardo={isola===1?-1:1}/></div>
  </>;
}
