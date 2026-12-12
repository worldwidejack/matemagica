import {nuovoTiro} from './variazioni';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { strumento, suona, vibra } from '@/audio/sfx';
import { Micio } from '@/citta/Attori';
import { PARTENZA, bersagli, colpo, limita, lungo, tiri, traccia, type Prova } from './regole';

const punti = (x:number,y:number,r:number) => Array.from({length:10},(_,i)=>{
  const d=i%2?r*.46:r,a=i*Math.PI/5;
  return [x+Math.sin(a)*d,y-Math.cos(a)*d].join(',');
}).join(' ');

export function Cometa({atto,vinci,aiuto,finita,bis}:Prova){
  const [angolo,sposta]=useState([-18,14,-37][atto]!);
  const [presa,tieni]=useState<number>();
  const [tempo,tic]=useState<number>();
  const anim=useRef(0);
  const tentativi=useRef(0);
  const [esito,dici]=useState('');
  const volo=tempo!==undefined;
  const bloccato=volo||finita;
  const [mira]=useState(()=>bis?nuovoTiro(atto,Math.random):tiri[atto]!);
  const stelle=bersagli(atto,mira);
  const s=traccia(angolo,atto);
  const lunghezza=s.at(-1)!.fine;
  const impatti=stelle.map(p=>colpo(s,p,mira.r+10));
  const raggiunte=impatti.map(u=>u<=(tempo??-1));
  const pos=lungo(s,tempo??0);
  const direzione=tempo??(aiuto?lunghezza:atto===0?285:189);
  const linea=(fine:number)=>[PARTENZA,...s.filter(t=>t.fine<fine).map(t=>t.a),lungo(s,fine)].map(p=>p.x+','+p.y).join(' ');
  const punta=(a:number)=>{
    if(!bloccato){sposta(limita(Math.round(a*2)/2,-68,68));dici('')}
  };
  const leggi=(e:PointerEvent<SVGSVGElement>)=>{
    const inv=e.currentTarget.getScreenCTM()?.inverse();
    if(!inv)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(inv);
    punta(Math.atan2(p.x-170,Math.max(58,354-p.y))*180/Math.PI);
  };
  useEffect(()=>()=>cancelAnimationFrame(anim.current),[]);
  function tira(){
    if(bloccato||presa!==undefined)return;
    let istante:number|undefined;
    const durata=Math.min(1950,lunghezza*1.52+180);
    let ultima=-1;
    const frase:number[]=[];
    const note=[3,5,7,9];
    const mano=angolo<0?1:0;
    tentativi.current++;
    suona('cip',.2);dici('');tic(0);
    function fotogramma(t:number){
      istante??=t;
      const ora=limita((t-istante)/durata,0,1)*lunghezza;
      tic(ora);
      s.slice(0,-1).forEach((tr,i)=>{
        if(tr.fine>ultima&&tr.fine<=ora){suona('tick',i/6);frase.push(2+i)}
      });
      impatti.forEach((v,i)=>{
        if(v>ultima&&v<=ora){
          const n=note[i]!+mano+Math.floor(Math.abs(angolo)/24);strumento(0,n);frase.push(n);vibra(10);
        }
      });
      ultima=ora;
      if(ora<lunghezza){anim.current=requestAnimationFrame(fotogramma);return}
      if(impatti.every(Number.isFinite))vinci(frase);
      else{
        const quante=impatti.filter(Number.isFinite).length;
        dici((quante?quante+' su '+stelle.length+'! ':'')+(tentativi.current>=2&&!aiuto?'Prova la scia dorata con Indizio.':'Ritocca la mira e rilancia.'));
        tic(undefined);
      }
    }
    anim.current=requestAnimationFrame(fotogramma);
  }
  const bordo=atto>0?'M24 354V26H316V354':'M24 354V26 M316 354V26';
  const vicino=angolo>0?1:-1;
  return <>
    <p className="consegna-nota">Prendi {stelle.length===2?'entrambe le stelle':'tutte le stelle'} in un tiro.<br/>{atto?'Rimbalzi anche sul soffitto.':'Tieni premuto e sposta la mira.'}</p>
    <div className="teatro">
      <svg viewBox="0 0 340 402" className="cometa" aria-label="Mira la cometa" role="slider" aria-valuemin={-68} aria-valuemax={68}
        aria-valuenow={angolo} tabIndex={0} onKeyDown={e=>{
          if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();punta(angolo+(e.key==='ArrowRight'?1:-1))}
          if(e.key==='Enter'||e.key===' '){e.preventDefault();tira()}
        }}
        onPointerDown={e=>{if(bloccato||presa!==undefined)return;e.currentTarget.setPointerCapture(e.pointerId);tieni(e.pointerId);leggi(e)}}
        onPointerMove={e=>{if(e.pointerId===presa)leggi(e)}}
        onPointerUp={e=>{if(e.pointerId===presa)tieni(undefined)}} onPointerCancel={()=>tieni(undefined)}>
        <defs>
          <linearGradient id="ottone-sponda" x2="0" y2="1"><stop stopColor="#fff5a2"/><stop offset=".43" stopColor="#f9a128"/><stop offset=".68" stopColor="#ffdc72"/><stop offset="1" stopColor="#ed9441"/></linearGradient>
          <radialGradient id="nebulosa"><stop stopColor="#22adc7" stopOpacity=".33"/><stop offset="1" stopColor="#121b63" stopOpacity=".1"/></radialGradient>
        </defs>
        <rect x="22" y="21" width="297" height="336" fill="url(#nebulosa)"/>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={bordo} stroke="#411435" strokeWidth="19"/>
          <path d={bordo} stroke="#e04b39" strokeWidth="15"/>
          <path d={bordo} stroke="#ff9d42" strokeWidth="6"/>
          <path d={bordo} stroke="#fff4af" strokeWidth="3" strokeDasharray="1 13"/>
        </g>
        {[24,316].map(x=><g key={x}>
          <path d={'M'+x+' 7l13 22-13 24-13-24Z'} fill="#ffb534" stroke="#6c213c" strokeWidth="3"/>
          <circle cx={x} cy="28" r="6" fill="#fffaab"/>
          <circle cx={x} cy="354" r="13" fill="#cf4137" stroke="#ffcf4d" strokeWidth="4"/>
          <circle cx={x-3} cy="351" r="4" fill="#fff5c3"/>
        </g>)}
        {aiuto&&!bloccato&&<polyline points={[PARTENZA,...traccia(mira.angolo,atto).map(t=>t.a)].map(p=>p.x+','+p.y).join(' ')} stroke="#ffca31" strokeWidth="4" opacity=".8" strokeDasharray="10 10" fill="none"/>}
        <g strokeLinecap="round" fill="none">
          {esito&&<polyline points={linea(lunghezza)} stroke="#f59bad" strokeWidth="3" strokeDasharray="5 7" opacity=".6"/>}
          <polyline points={linea(direzione)} stroke="#68f5f7" strokeWidth={volo?8:4} opacity=".35"/>
          <polyline points={linea(direzione)} stroke="#fffddd" strokeWidth={volo?3:5} strokeDasharray={volo?undefined:'1 14'} className={volo?'':'polvere'}/>
        </g>
        {s.slice(0,-1).filter(t=>t.fine<direzione).map(t=><circle key={t.fine} cx={t.a.x} cy={t.a.y} r="7" fill="#fff8b1"/>)}
        {stelle.map(({x,y},i)=><g key={i} transform={'translate('+x+' '+y+')'}>
          <g className={raggiunte[i]?'stella-presa':'gemma'}>
            <circle r={mira.r} fill={raggiunte[i]?'#ffcd42':'#281e64'} stroke="#ffc63f" strokeWidth="2"/>
            <polygon points={punti(0,0,mira.r*.87)} fill={raggiunte[i]?'#fffbd6':'#ffce3c'}/>
            <path d={'M0 '+(-mira.r*.87)+'L0 0L-6 -6Z'} fill="#fff4ae"/>
          </g>
        </g>)}
        <g transform={'translate('+(vicino>0?42:208)+' 311)'}><foreignObject width="90" height="83">
          <Micio sguardo={vicino} umore={finita?'felice':esito?'sorpreso':'attento'} salta={finita}/>
        </foreignObject></g>
        <g transform={'translate(170 354) rotate('+angolo+')'}>
          <circle r="30" fill="#b83835" stroke="#ffce54" strokeWidth="4"/>
          <path d="M-23 13L-14 -36H14L23 13Q0 24-23 13" fill="#0b2152" stroke="#fbb349" strokeWidth="3"/>
          <path d="M-19 -34H19V-24H-19Z" fill="#ffca4c"/><path d="M-9 -22L-14 3" stroke="#26739a" strokeWidth="6"/>
        </g>
        <g className="luce-palla" transform={'translate('+pos.x+' '+pos.y+')'}>
          <circle r="13" fill="#ff6f48" stroke="#fff4ac" strokeWidth="3"/><circle cx="-3" cy="-4" r="5" fill="#ffffdd"/>
        </g>
      </svg>
    </div>
    <div className="battiti">
      <p role="status">{esito|| (aiuto?'Segui l’oro. Mira a '+mira.angolo+'°.':volo?raggiunte.filter(Boolean).length+' / '+stelle.length:'Mira '+angolo+'°')}</p>
      <div className="leve">
        <button aria-label="Mira a sinistra" disabled={bloccato} onClick={()=>punta(angolo-1)}>−</button>
        <button className="lancia" onClick={tira} disabled={bloccato}>Lancia</button>
        <button aria-label="Mira a destra" disabled={bloccato} onClick={()=>punta(angolo+1)}>+</button>
      </div>
    </div>
  </>;
}
