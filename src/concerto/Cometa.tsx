import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {strumento,suona,vibra} from '@/audio/sfx';
import {menoMovimento} from '@/anim/orologio';
import {Guida,useReazione} from './Guida';
import {PARTENZA,limita,lungo,type Prova} from './regole';
import {flipper,punteggi} from './flipper';

export function Cometa({atto,vinci,aiuto,finita,bis}:Prova){
  const [tavolo]=useState(()=>flipper(atto,bis?Math.random:undefined));
  const {piste,via,segni,punti,meta,centro,iniziale}=tavolo;
  const [scelta,sposta]=useState(()=>piste.findIndex(p=>p.angolo===iniziale));
  const presa=useRef<number>(undefined);
  const [tempo,tic]=useState<number>();
  const anim=useRef(0);
  const [errore,avvisa]=useState(false);
  const {evento,reagisci}=useReazione();
  const volo=tempo!==undefined;
  const bloccato=volo||finita;
  const {angolo,tratti,urti}=piste[scelta]!;
  const valori=punteggi(via,segni,urti), totale=valori.at(-1)!;
  const ultimo=urti.at(-1)!.t;
  const toccate=urti.filter(u=>u.t<=(tempo??-1)).length;
  const pos=lungo(tratti,tempo??0);
  const rotta=[PARTENZA,...tratti.filter(t=>t.fine<ultimo).map(t=>t.a),lungo(tratti,ultimo)]
    .map(p=>p.x+','+p.y).join(' ');
  function punta(j:number){
    if(bloccato||scelta===j||!piste[j])return;
    sposta(j);avvisa(false);suona('tick',j/10);reagisci('pensa');
  }
  function leggi(e:PointerEvent<SVGSVGElement>){
    const inv=e.currentTarget.getScreenCTM()?.inverse();
    if(!inv)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(inv);
    const a=Math.atan2(p.x-170,Math.max(28,354-p.y))*180/Math.PI;
    punta(piste.reduce((m,p,i)=>Math.abs(p.angolo-a)<Math.abs(piste[m]!.angolo-a)?i:m,0));
  }
  useEffect(()=>()=>cancelAnimationFrame(anim.current),[]);
  function tira(){
    if(bloccato||presa.current!==undefined)return;
    let inizio:number|undefined;
    let contate=0;
    const frase:number[]=[];
    const quiete=menoMovimento();
    suona('cip',.2);avvisa(false);reagisci('tiro');tic(0);
    // Ferma per un istante la cometa a ogni operazione, anche quando due
    // stelle sono vicine. Il tempo è indipendente dai fotogrammi del telefono.
    function fotogramma(t:number){
      inizio??=t;
      const ms=t-inizio;
      const tratto=quiete?1:335, pausa=quiete?175:270;
      const passo=tratto+pausa;
      const k=Math.min(urti.length-1,Math.floor(ms/passo));
      const da=urti[k-1]?.t??0;
      const ora=da+(urti[k]!.t-da)*limita((ms-passo*k)/tratto,0,1);
      const n=Math.min(urti.length,Math.floor((ms+pausa)/passo));
      tic(n>k?urti[k]!.t:ora);
      while(contate<n){
        const grado=2+Math.abs(valori[++contate]!)%8;
        frase.push(grado);strumento(0,grado);vibra(10);
      }
      if(ms<passo*urti.length){anim.current=requestAnimationFrame(fotogramma);return}
      if(totale===meta){
        vinci(frase,urti.map(({i},k)=>valori[k]+' '+segni[i]![0]+' '+segni[i]!.slice(1)+' = '+valori[k+1]).join('  ·  '));
      }else{
        suona('sbagliato');reagisci('male');avvisa(true);tic(undefined);
      }
    }
    anim.current=requestAnimationFrame(fotogramma);
  }
  const bordo=atto>0?'M24 354V26H316V354':'M24 354V26 M316 354V26';
  const r=27-atto*2;
  const vedi=errore?urti.length:toccate;
  const colpita=urti[toccate-1];
  const testo=finita?'Tutte le stelle al loro posto!':
    volo?(colpita?valori[toccate-1]+' '+segni[colpita.i]![0]+' '+segni[colpita.i]!.slice(1)+' = '+valori[toccate]:'Si parte da '+via+'…'):
    aiuto?(angolo===centro?'Ora lancia!':'Usa la freccia a '+(centro>angolo?'destra':'sinistra')+' fino a '+centro+'°.'):
    errore?(totale>meta?'Hai fatto '+(totale-meta)+' di troppo.':'Ti mancano '+(meta-totale)+'!')+' Cambia mira.':
    'Trascina per mirare. Fai i conti nell’ordine, poi lancia!';
  return <>
    <Guida gioco={0} titolo={'Da '+via+' a '+meta+' in un tiro'} evento={evento} finita={finita} aiuto={aiuto&&!volo}
      sguardo={volo?(pos.x-170)/150:Math.sign(angolo)}>{testo}</Guida>
    <div className="teatro">
      <svg viewBox="0 0 340 402" className="cometa" aria-label="Mira la cometa" role="slider" aria-valuemin={piste[0]!.angolo} aria-valuemax={piste.at(-1)!.angolo}
        aria-valuenow={angolo} aria-valuetext={angolo+' gradi, '+urti.map(u=>segni[u.i]).join(' poi ')} tabIndex={0} onKeyDown={e=>{
          if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();punta(scelta+(e.key==='ArrowRight'?1:-1))}
          if(e.key==='Enter'||e.key===' '){e.preventDefault();tira()}
        }}
        onPointerDown={e=>{if(bloccato||presa.current!==undefined)return;e.currentTarget.setPointerCapture(e.pointerId);presa.current=e.pointerId;leggi(e)}}
        onPointerMove={e=>{if(e.pointerId===presa.current)leggi(e)}}
        onPointerUp={()=>{presa.current=undefined}} onPointerCancel={()=>{presa.current=undefined}}>
        <defs>
          <radialGradient id="nebulosa"><stop stopColor="var(--vi-purple)" stopOpacity=".33"/><stop offset="1" stopColor="var(--vi-dusk)" stopOpacity=".1"/></radialGradient>
        </defs>
        <rect x="22" y="21" width="297" height="336" fill="url(#nebulosa)"/>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={bordo} stroke="#411435" strokeWidth="19"/>
          <path d={bordo} stroke="var(--vi-fire)" strokeWidth="15"/>
          <path d={bordo} stroke="#ff9d42" strokeWidth="6"/>
          <path d={bordo} stroke="#fff4af" strokeWidth="3" strokeDasharray="1 13"/>
        </g>
        {[24,316].map(x=><g key={x}>
          <path d={'M'+x+' 7l13 22-13 24-13-24Z'} fill="#ffb534" stroke="#6c213c" strokeWidth="3"/>
          <circle cx={x} cy="28" r="6" fill="#fffaab"/>
          <circle cx={x} cy="354" r="13" fill="#cf4137" stroke="var(--vi-gold)" strokeWidth="4"/>
          <circle cx={x-3} cy="351" r="4" fill="#fff5c3"/>
        </g>)}
        <g strokeLinecap="round" fill="none">
          <polyline points={rotta} stroke="#68f5f7" strokeWidth="7" opacity=".34"/>
          <polyline points={rotta} stroke="#fffddd" strokeWidth="5" strokeDasharray="1 14" className="polvere"/>
        </g>
        {tratti.filter(t=>t.fine<ultimo).map(t=><circle key={t.fine} cx={t.a.x} cy={t.a.y} r="7" fill="#fff8b1"/>)}
        {punti.map(({x,y},i)=>{
          const ordine=urti.findIndex(u=>u.i===i),attiva=ordine>=0,presa=attiva&&ordine<toccate;
          return <g key={i} transform={'translate('+x+' '+y+')'}>
            <g className={presa?'stella-presa':attiva?'gemma':''}>
              <path d="M0 -36L10 -22L33 -14L23 5L22 30L0 24L-22 30L-23 5L-33 -14L-10 -22Z"
                transform={'scale('+r/27+')'} fill={attiva?'var(--vi-gold)':'var(--vi-purple)'} stroke={attiva?'var(--vi-milk)':'var(--vi-lilac)'} strokeWidth="2"/>
              <circle r={r*.86} fill={presa?'#60ffe8':attiva?'#ffe478':'var(--vi-ink)'}/>
              <text y="2" dominantBaseline="middle" textAnchor="middle" fill={attiva?'var(--vi-ink)':'var(--vi-milk)'} fontSize={r*.82} fontWeight="950">{segni[i]}</text>
            </g>
          </g>;
        })}
        <g transform={'translate(170 354) rotate('+angolo+')'}>
          <circle r="30" fill="#b83835" stroke="#ffce54" strokeWidth="4"/>
          <path d="M-23 13L-14 -36H14L23 13Q0 24-23 13" fill="#0b2152" stroke="#fbb349" strokeWidth="3"/>
          <path d="M-19 -34H19V-24H-19Z" fill="#ffca4c"/><path d="M-9 -22L-14 3" stroke="#26739a" strokeWidth="6"/>
        </g>
        <g className="luce-palla" transform={'translate('+pos.x+' '+pos.y+')'}>
          <circle r={volo?22:19} fill="var(--vi-aubergine)" stroke="#fff4ac" strokeWidth="3"/>
          <text y="1" dominantBaseline="middle" textAnchor="middle" fill="var(--vi-milk)" fontWeight="750" fontSize={valori[toccate]!>=100?17:22}>{valori[toccate]}</text>
        </g>
        <text x="238" y="365" fill="var(--vi-milk)" fontSize="18" fontWeight="850">{angolo}°</text>
      </svg>
    </div>
    <div className="battiti">
      <p className="calcolo" role="status" aria-label={'Parti da '+via+', '+urti.map(u=>segni[u.i]).join(' poi ')+', risultato '+(errore||finita?totale:'da trovare')}>
        <b>{via}</b>{urti.map(({i},k)=><span key={k} className={vedi>k?'fatta':''}>
          <i>→</i>{segni[i]}</span>)}<i>{volo&&!finita?'→':'='}</i><b className={errore?'fuori':''}>{errore||finita?totale:volo?valori[toccate]:'?'}</b>
      </p>
      <div className="leve">
        <button aria-label="Mira a sinistra" disabled={bloccato||!scelta} onClick={()=>punta(scelta-1)}>←</button>
        <button className="lancia" onClick={tira} disabled={bloccato}>Lancia</button>
        <button aria-label="Mira a destra" disabled={bloccato||scelta===piste.length-1} onClick={()=>punta(scelta+1)}>→</button>
      </div>
    </div>
  </>;
}
