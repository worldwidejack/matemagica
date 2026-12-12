import {nuovaFigura} from './variazioni';
import {useRef, useState, type PointerEvent} from 'react';
import {strumento,suona,vibra} from '@/audio/sfx';
import {figure,lato,passati,prossimoNodo,type Prova} from './regole';
import {Micio} from '@/citta/Attori';

const profili=['M46 116L127 192L200 100L298 192L200 284L127 192L46 268Z',
  'M37 238L110 326H230L303 238Z M163 54L54 194H278Z','M41 72L120 130H220L299 72L292 226L170 319L48 226Z'];
export function Filo({atto,vinci,aiuto,finita,bis}:Prova){
  const [via,segna]=useState<number[]>([]);
  const [errore,avvisa]=useState('');
  const [dito,muovi]=useState<number[]>();
  const gesto=useRef<{id:number;ultimo:number}|null>(null);
  const [f]=useState(()=>bis?nuovaFigura(atto,Math.random):figure[atto]!);
  const usati=passati(f,via);
  const da=via.at(-1), qui=da===undefined?undefined:f.nodi[da];
  const bloccato=da!==undefined&&!f.lati.some((l,i)=>l.includes(da)&&!usati.has(i));
  const suggerito=aiuto?prossimoNodo(f,via):-1;
  const grado=(n:number)=>Math.round((340-f.nodi[n]![1]!)/44)+n%3;
  const frase=(v:number[])=>v.map(grado);
  function aggiungi(n:number){
    if(finita||da===n)return;
    const i=da===undefined?-1:lato(f,da,n);
    if(da!==undefined&&(i<0||usati.has(i))){
      suona('sbagliato');avvisa(i<0?'Segui una linea tratteggiata.':'Filo già acceso. Puoi annullare.');return;
    }
    const v=[...via,n];segna(v);avvisa('');strumento(1,grado(n));vibra(7);
    if(v.length===f.lati.length+1)vinci(frase(v));
  }
  function tocca(e:PointerEvent<SVGSVGElement>,inizio:boolean){
    if(finita||(!inizio&&gesto.current?.id!==e.pointerId))return;
    const m=e.currentTarget.getScreenCTM();if(!m)return;
    const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
    const n=f.nodi.findIndex(([a,b])=>Math.hypot(a!-x,b!-y)<(inizio?31:24));
    if(inizio){
      if(n<0||gesto.current)return;
      e.currentTarget.setPointerCapture(e.pointerId);
      gesto.current={id:e.pointerId,ultimo:-1};
    }
    if(n>=0 && gesto.current && n!==gesto.current.ultimo){
      gesto.current.ultimo=n;aggiungi(n);
    }
    muovi([x,y]);
  }
  const alza=()=>{gesto.current=null;muovi(undefined)};
  const torna=(daCapo=false)=>{segna(daCapo?[]:via.slice(0,-1));avvisa('');suona('tap');alza()};
  const guida=aiuto&&suggerito<0?'Annulla una mossa. Qui il filo si spezza.':aiuto?'Segui la stella cerchiata.':'';
  return <>
    <p className="consegna-nota">Accendi ogni linea una volta sola.<br/>Trascina o tocca una stella alla volta.</p>
    <div className="teatro">
      <svg viewBox="0 0 340 402" className="ricamo" onPointerDown={e=>tocca(e,true)}
        onPointerMove={e=>tocca(e,false)} onPointerUp={alza} onPointerCancel={alza}>
        <path d={bis?'M'+f.nodi.map(c=>c.join(' ')).join('L')+'Z':profili[atto]} fill={['#22c0af','#ff9e38','#ac7cff'][atto]} opacity={finita?.8:.1}/>
        {f.lati.map(([a,b],i)=>{
          const [x,y]=f.nodi[a!]!,[u,v]=f.nodi[b!]!;
          return <line key={i} x1={x} y1={y} x2={u} y2={v} strokeLinecap="round" strokeWidth={usati.has(i)?6:3}
            stroke={usati.has(i)?'#ffcd48':'#c3daec'} strokeDasharray={usati.has(i)?undefined:'4 10'}
            className={usati.has(i)?'dorata':''}/>;
        })}
        {qui&&dito&&!finita&&<line x1={qui[0]} y1={qui[1]} x2={dito[0]} y2={dito[1]} stroke="#fff6ca" opacity=".8" strokeWidth="3"/>}
        {f.nodi.map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'} role="button" aria-label={'Stella '+(i+1)}
          tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();aggiungi(i)}}}
          onClick={e=>{if(e.detail===0)aggiungi(i)}}>
          <circle r="30" fill="transparent"/>
          {suggerito===i&&<circle r="29" stroke="#fff591" fill="none" strokeWidth="3" strokeDasharray="4 4" className="indica"/>}
          <circle r={da===i?20:16} fill={da===i?'#fb6037':'#142654'} stroke={via.includes(i)?'#ffce3c':'#82e5e9'} strokeWidth="2"/>
          <path d="M0 -21 Q2 -2 17 0Q2 3 0 21Q-2 2-17 0Q-3 -2 0 -21" fill={via.includes(i)?'#ffce3c':'#fff4cd'} className="gemma"/>
        </g>)}
        {finita&&!bis&&atto===0&&<circle cx="241" cy="177" r="8" fill="#14132f"/>}
      </svg>
      <div className="gatto-filo"><Micio sguardo={!qui?0:qui[0]!>170?1:-1} umore={finita?'felice':errore||bloccato?'sorpreso':'attento'}/></div>
    </div>
    <div className="battiti">
      <p role="status">{guida||errore||(bloccato&&!finita?'Vicolo cieco. Annulla e cambia strada.':finita?f.nome:via.length?usati.size+' / '+f.lati.length+' linee accese':'Puoi ripassare sulle stelle.')}</p>
      <div className="leve">
        <button disabled={!via.length||finita} onClick={()=>torna()}>↶ Annulla</button>
        <button disabled={!via.length||finita} onClick={()=>torna(true)}>Ricomincia</button>
      </div>
    </div>
  </>;
}
