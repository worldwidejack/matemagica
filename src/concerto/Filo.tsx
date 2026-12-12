import {nuovaFigura} from './variazioni';
import {useRef, useState, type PointerEvent} from 'react';
import {strumento,suona,vibra} from '@/audio/sfx';
import {figure,lato,passati,prossimoNodo,type Prova} from './regole';
import {Guida,useReazione} from './Guida';

const profili=['M46 116L127 192L200 100L298 192L200 284L127 192L46 268Z',
  'M37 238L110 326H230L303 238Z M163 54L54 194H278Z','M41 72L120 130H220L299 72L292 226L170 319L48 226Z'];
export function Filo({atto,vinci,aiuto,finita,bis}:Prova){
  const [via,segna]=useState<number[]>([]);
  const [errore,avvisa]=useState('');
  const [dito,muovi]=useState<number[]>();
  const gesto=useRef<{id:number;ultimo:number}|null>(null);
  const [f]=useState(()=>bis?nuovaFigura(atto,Math.random):figure[atto]!);
  const {evento,reagisci}=useReazione();
  const usati=passati(f,via);
  const fili=f.nodi.map((_,n)=>f.lati.filter((l,i)=>l.includes(n)&&!usati.has(i)).length);
  const da=via.at(-1), qui=da===undefined?undefined:f.nodi[da];
  const bloccato=da!==undefined&&!f.lati.some((l,i)=>l.includes(da)&&!usati.has(i));
  const suggerito=aiuto?prossimoNodo(f,via):-1;
  const grado=(n:number)=>Math.round((340-f.nodi[n]![1]!)/44)+n%3;
  const frase=(v:number[])=>v.map(grado);
  function aggiungi(n:number){
    if(finita||da===n)return;
    if(da===undefined&&fili[n]!%2===0){
      avvisa(fili[n]+' è pari. Parti da un numero dispari.');
      reagisci('male');suona('sbagliato');return;
    }
    const i=da===undefined?-1:lato(f,da,n);
    if(da!==undefined&&(i<0||usati.has(i))){
      reagisci('male');suona('sbagliato');avvisa(i<0?'Segui una linea tratteggiata.':'Filo già acceso. Puoi annullare.');return;
    }
    const v=[...via,n];segna(v);avvisa('');strumento(1,grado(n));vibra(7);
    if(v.length===f.lati.length+1){
      vinci(frase(v),'Hai acceso '+f.lati.length+' fili. Solo le due estremità avevano un numero dispari di fili.');
    }else{
      const esisteUscita=fili[n]!>1||da===undefined;
      reagisci(!esisteUscita?'male':fili[n]===2?'bene':'pensa');
      if(!esisteUscita)suona('sbagliato');
    }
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
  const torna=(daCapo=false)=>{segna(daCapo?[]:via.slice(0,-1));avvisa('');reagisci('pensa');suona('tap');alza()};
  const guida=aiuto&&suggerito<0?'Annulla una mossa. Qui il filo si spezza.':aiuto?'Segui la stella cerchiata.':'';
  return <>
    <Guida gioco={1} titolo="Accendi tutti i fili" evento={evento} finita={finita} aiuto={aiuto}
      sguardo={qui?Math.sign(qui[0]!-170):0}>
      {finita?'Tutti a zero!':guida||errore||(bloccato?'Qui il filo finisce. Annulla e cambia strada.':
        via.length?'Tocca una stella collegata. Usa ogni filo una sola volta.':'Parti da un numero dispari. Tocca le stelle una dopo l’altra.')}
    </Guida>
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
        {f.nodi.map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'} role="button" aria-label={'Stella '+(i+1)} aria-description={fili[i]+' fili liberi'}
          tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();aggiungi(i)}}}
          onClick={e=>{if(e.detail===0)aggiungi(i)}}>
          <circle r="30" fill="transparent"/>
          {suggerito===i&&<circle r="29" stroke="#fff591" fill="none" strokeWidth="3" strokeDasharray="4 4" className="indica"/>}
          <circle r="23" fill={da===i?'#fb6037':!fili[i]?'#17465a':'#142654'} stroke={via.includes(i)?'#ffce3c':'#82e5e9'} strokeWidth={da===i?4:2}/>
          <path d="M-19 -22L-16 -16L-10 -13L-16 -10L-19 -4L-22 -10L-28 -13L-22 -16Z" fill="#ffdf77" className="gemma"/>
          <text key={fili[i]} textAnchor="middle" y="8" fill={fili[i]?'#fff3d4':'#63ffe5'} fontSize="24" fontWeight="950" className="decompte">{fili[i]||'✓'}</text>
        </g>)}
        {finita&&!bis&&atto===0&&<circle cx="241" cy="177" r="8" fill="#14132f"/>}
      </svg>
    </div>
    <div className="battiti">
      <p role="status">{finita?f.nome:via.length?usati.size+' / '+f.lati.length+' fili · Puoi tornare sulle stelle.':'Ogni numero conta i fili ancora liberi.'}</p>
      <div className="leve">
        <button disabled={!via.length||finita} onClick={()=>torna()}>↶ Annulla</button>
        <button disabled={!via.length||finita} onClick={()=>torna(true)}>Ricomincia</button>
      </div>
    </div>
  </>;
}
