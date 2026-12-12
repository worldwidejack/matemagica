import {nuovoCielo} from './variazioni';
import {useState} from 'react';
import {strumento,suona} from '@/audio/sfx';
import {allineati,cieli,passi,resta,sequenza,type Prova} from './regole';
import {Micio} from '@/citta/Attori';

const colori=['#ffd555','#59eee1','#ffa382'];
const nomi=['Oro','Acqua','Corallo'];
export function Eclissi({atto,vinci,aiuto,finita,bis}:Prova){
  const [c]=useState(()=>bis?nuovoCielo(atto,Math.random):cieli[atto]!);
  const [scelte,scegli]=useState<number[]>([]);
  const totale=passi(c,scelte), residui=resta(c,totale);
  const completo=scelte.length===c.limite;
  const soluzione=aiuto?sequenza(c,scelte):null;
  const hint=soluzione?.[scelte.length];
  const seleziona=(j:number)=>{
    if(finita||scelte.includes(j)||completo)return;
    const v=[...scelte,j];
    scegli(v);strumento(3,c.salti[j]!%8+1);
    if(allineati(c,v))vinci(v.flatMap(i=>[c.salti[i]!%6,(c.salti[i]!+3)%8]));
  };
  return <>
    <p className="consegna-nota">Porta i pianeti in cima in {c.limite} salti.<br/>Ogni salto li muove tutti in avanti.</p>
    <div className="teatro">
      <svg viewBox="0 0 340 402" className="orologio" aria-label="Orbita dei pianeti">
        <defs>
          {colori.map((col,i)=><radialGradient id={'palla'+i} key={col} cx=".33" cy=".28" r=".74">
            <stop stopColor="#fff7d6"/><stop offset=".62" stopColor={col}/><stop offset="1" stopColor={['#dd5527','#0e8d92','#d33261'][i]}/>
          </radialGradient>)}
        </defs>
        <g transform="translate(170 183)">
          <path d="M-19 -167H19L0 -47Z" fill="#ffef9129"/>
          <path d="M0 -174L7 -162L0 -153L-7 -162Z" fill="#ffeea2"/>
          <path d="M-25 -166H-60M25 -166H60" stroke="#fcdc84" strokeWidth="2"/>
          <circle r="160" fill="#0b183660" stroke="#fcdc846b" strokeDasharray="1 9" strokeWidth="3"/>
          <circle r={c.periodi.length===2?77:49} fill="#ffb83b"/>
          <circle cx="7" cy="-7" r={c.periodi.length===2?70:43} fill="#ffdf73"/>
          {c.periodi.map((periodo,i)=>{
            const r=140-i*(c.periodi.length===2?43:37),col=colori[i];
            const rot=(totale-c.mancano[i]!)*360/periodo;
            return <g key={i}>
              <circle r={r} fill="none" stroke={col} strokeWidth="2" opacity=".67"/>
              {Array.from({length:periodo},(_,j)=><g key={j} transform={'rotate('+(360*j/periodo)+')'}>
                <circle cy={-r} r={j?5:17} fill={j?col:'#091737'} stroke={col} strokeWidth="2.5" strokeDasharray={!j?'4 3':undefined}/>
              </g>)}
              <g style={{transform:'rotate('+rot+'deg)'}} className="via-lattea">
                <circle cy={-r} r="14" fill={'url(#palla'+i+')'} stroke="#fff1d2" strokeWidth="1.5" className={residui[i]===0?'gemma':''}/>
                <g transform={'translate(0 '+(-r)+')'}><text y="6" textAnchor="middle" fill="#121538" fontWeight="950" fontSize="16" className="via-lattea" style={{transform:'rotate('+(-rot)+'deg)'}}>{periodo}</text></g>
              </g>
            </g>
          })}
        </g>
        {residui.map((n,i)=><text key={i} x={(i+.5)*340/residui.length} y="376" textAnchor="middle" fill={colori[i]} fontSize="16" fontWeight="900">{nomi[i]} {n===0?'✓':'+'+n}</text>)}
      </svg>
      <div className={'gatto-orbita'+(c.periodi.length===3?' piccolo':'')}><Micio umore={finita?'felice':completo?'sorpreso':'attento'} salta={finita} sguardo={scelte.length%2?-1:1}/></div>
    </div>
    <div className="battiti tempo">
      <p role="status">{finita?'Insieme!':aiuto?hint!==undefined?'Prova il salto +'+c.salti[hint]+'.':'Annulla l’ultimo salto.':completo?'Non coincidono. Cambia un salto.':'Il numero sul pianeta è un giro intero.'}</p>
      <div className="leve ore">
        {c.salti.map((n,j)=><button key={j} className={(hint===j?'suggerita ':'')+(scelte.includes(j)?'usata':'')}
          disabled={finita||completo||scelte.includes(j)} onClick={()=>seleziona(j)}>+{n}</button>)}
      </div>
      <button className="pentimento" disabled={!scelte.length||finita} onClick={()=>{scegli(scelte.slice(0,-1));suona('tap')}}>↶ Annulla {scelte.length?'· '+scelte.map(i=>c.salti[i]).join(' + '):''}</button>
    </div>
  </>;
}
