import {nuovaArpa} from './variazioni';
import {useMemo,useRef,useState,type PointerEvent} from 'react';
import {pizzica,suona} from '@/audio/sfx';
import {Passero,Micio} from '@/citta/Attori';
import {arpe,accorda,accordata,sposta,type Prova} from './regole';

export function Arpa({atto,vinci,aiuto,finita,bis}:Prova){
  const [{inizio,meta}]=useState(()=>bis?nuovaArpa(atto,Math.random):arpe[atto]!);
  const [storia,salva]=useState([inizio]);
  const [scelta,scegli]=useState(0);
  const [fermo,blocca]=useState(false);
  const [corrente,mostra]=useState<number[]>();
  const presa=useRef<{i:number;id:number;y:number;passo:number}|null>(null);
  const base=storia.at(-1)!, v=corrente??base;
  const n=v.length;
  const suggerita=useMemo(()=>aiuto?accorda(base,meta)[0]:undefined,[aiuto,base,meta]);
  const fatti=v.filter((x,i)=>meta[i]===x).length;
  function applica(i:number,w:number[]){
    if(finita||w[i]===base[i])return;
    blocca(false);
    salva([...storia,w]);pizzica(w[i]!);pizzica(w[(i+1)%n]!);
    if(accordata(w,meta))vinci([...storia.slice(-8).map((s,k)=>8-s[k%n]!),...meta.map(x=>10-x)]);
  }
  function inizia(e:PointerEvent<HTMLButtonElement>,i:number){
    if(presa.current||finita)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    presa.current={i,id:e.pointerId,y:e.clientY,passo:e.currentTarget.parentElement!.getBoundingClientRect().height/7};
    scegli(i);blocca(false);pizzica(v[i]!);
  }
  function muovi(e:PointerEvent<HTMLButtonElement>,fine=false){
    const p=presa.current;
    if(!p||e.pointerId!==p.id)return;
    const w=sposta(base,p.i,Math.round((e.clientY-p.y)/p.passo));
    if(fine){presa.current=null;mostra(undefined);blocca(w[p.i]===base[p.i]&&Math.abs(e.clientY-p.y)>p.passo/2);applica(p.i,w)}
    else if(w[p.i]!==v[p.i]){mostra(w);pizzica(w[p.i]!)}
  }
  function modifica(d:number){applica(scelta,sposta(base,scelta,d))}
  const prossimo=(scelta+1)%n;
  const testo=suggerita?'Uccellino '+(suggerita.i+1)+' · '+Math.abs(suggerita.d)+(suggerita.d>0?' in giù':' in su'):
    fatti===n?'Tutti al nido!':fermo?'Fine corsa. Muovi un altro uccellino.':
    fatti+' su '+n+' al nido · Il '+(scelta+1)+' muove il '+(prossimo+1)+'.';
  return <>
    <p className="consegna-nota">Trascina gli uccellini nei cerchi.<br/>Se ne abbassi uno, il vicino sale.</p>
    <div className="teatro">
      <div className="arpa">
        <div className="gatto-arpa"><Micio sguardo={Math.sign(scelta-(n-1)/2)} umore={finita?'felice':'attento'} salta={finita}/></div>
        <div className="architrave"><i/><i/></div>
        <div className="corde">
          {v.map((q,i)=><div className={'corda'+(scelta===i?' attiva':'')+(prossimo===i?' vicina':'')} key={i}>
            <i className="filo-arpa" style={{height:100*q/7+'%'}}/>
            <b className="capotasto">{i+1}</b>
            {[2,3,4,5,6].map(k=><span className="tacca" key={k} style={{top:k/7*100+'%'}}/>)}
            <span className={'nido'+(q===meta[i]?' casa-piena':'')} style={{top:100*meta[i]!/7+'%'}}/>
            <button role="slider" aria-label={'Uccellino '+(i+1)} aria-valuemin={2} aria-valuemax={6}
              aria-valuenow={q} aria-valuetext={q+' su 6, cerchio a '+meta[i]}
              className={'cante'+(suggerita?.i===i?' suggerita':'')} style={{top:q/7*100+'%'}}
              onPointerDown={e=>inizia(e,i)} onPointerMove={e=>muovi(e)}
              onPointerUp={e=>muovi(e,true)} onPointerCancel={()=>{presa.current=null;mostra(undefined)}}
              onFocus={()=>scegli(i)} onClick={e=>{if(!e.detail){scegli(i);pizzica(q)}}}
              onKeyDown={e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();applica(i,sposta(base,i,e.key==='ArrowDown'?1:-1))}}}>
              <Passero tono={i} verso={i<n/2?1:-1}/>
              {q===meta[i]&&<span>✓</span>}
            </button>
          </div>)}
        </div>
      </div>
    </div>
    <div className="battiti">
      <p role="status">{testo}</p>
      <div className="leve">
        {[-1,1].map(d=><button key={d} disabled={finita||!!corrente||sposta(v,scelta,d)[scelta]===v[scelta]}
          aria-label={d<0?'Alza':'Abbassa'} onClick={()=>modifica(d)}>{d<0?'↑':'↓'}</button>)}
        <button disabled={finita||storia.length<2||!!corrente} onClick={()=>{salva(storia.slice(0,-1));blocca(false);suona('tap')}}>↶ Annulla</button>
      </div>
    </div>
  </>;
}
