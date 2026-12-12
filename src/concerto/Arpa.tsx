import {Guida,useReazione} from './Guida';
import {nuovaArpa} from './variazioni';
import {useMemo,useRef,useState,type PointerEvent} from 'react';
import {pizzica,suona} from '@/audio/sfx';
import {Passero} from '@/citta/Attori';
import {arpe,accorda,coppie,accordata,sposta,type Prova} from './regole';

export function Arpa({atto,vinci,aiuto,finita,bis}:Prova){
  const [{inizio,meta}]=useState(()=>bis?nuovaArpa(atto,Math.random):arpe[atto]!);
  const {evento,reagisci}=useReazione();
  const [storia,salva]=useState([inizio]);
  const [scelta,scegli]=useState(0);
  const [fermo,blocca]=useState(false);
  const [corrente,mostra]=useState<number[]>();
  const presa=useRef<{i:number;id:number;y:number;passo:number}|null>(null);
  const base=storia.at(-1)!, v=corrente??base;
  const n=v.length;
  const suggerita=useMemo(()=>aiuto?accorda(base,meta)[0]:undefined,[aiuto,base,meta]);
  const obiettivi=coppie(meta),somme=coppie(v);
  const fatti=somme.filter((x,i)=>obiettivi[i]===x).length;
  function applica(i:number,w:number[]){
    if(finita||w[i]===base[i])return;
    blocca(false);
    salva([...storia,w]);pizzica(w[i]!);pizzica(w[(i+1)%n]!);
    if(accordata(w,meta)){
      vinci([...storia.slice(-8).map((s,k)=>8-s[k%n]!),...w.map(x=>10-x)],
        coppie(w).map((x,i)=>w[i]+' + '+w[i+1]+' = '+x).join('  ·  '));
    }else{
      const punti=(z:number[])=>coppie(z).filter((x,i)=>obiettivi[i]===x).length;
      reagisci(punti(w)>punti(base)?'bene':'pensa');
    }
  }
  function inizia(e:PointerEvent<HTMLButtonElement>,i:number){
    if(presa.current||finita)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    presa.current={i,id:e.pointerId,y:e.clientY,passo:e.currentTarget.parentElement!.getBoundingClientRect().height/7};
    scegli(i);blocca(false);reagisci('pensa');pizzica(v[i]!);
  }
  function muovi(e:PointerEvent<HTMLButtonElement>,fine=false){
    const p=presa.current;
    if(!p||e.pointerId!==p.id)return;
    const w=sposta(base,p.i,Math.round((e.clientY-p.y)/p.passo));
    if(fine){
      presa.current=null;mostra(undefined);
      const limite=w[p.i]===base[p.i]&&Math.abs(e.clientY-p.y)>p.passo/2;
      blocca(limite);
      if(limite){reagisci('male');suona('sbagliato')}
      applica(p.i,w);
    }
    else if(w[p.i]!==v[p.i]){mostra(w);pizzica(w[p.i]!)}
  }
  function modifica(d:number){applica(scelta,sposta(base,scelta,d))}
  const prossimo=(scelta+1)%n;
  const delta=v[scelta]!-base[scelta]!;
  const cambio=(k:number)=>(k>0?'+':'−')+Math.abs(k);
  const testo=suggerita?'Uccellino '+(suggerita.i+1)+' · '+Math.abs(suggerita.d)+(suggerita.d>0?' in giù':' in su'):
    delta?'Corda '+(scelta+1)+'  '+cambio(delta)+'     ·     Corda '+(prossimo+1)+'  '+cambio(-delta):
    finita?'Tutte le somme tornano!':fermo?'Da 2 a 6. Prova un altro uccellino.':
    'Corde '+(scelta+1)+' e '+(prossimo+1)+' · Una sale, l’altra scende.';
  return <>
    <Guida gioco={2} titolo={'Completa '+(n-1)+' somme'} evento={evento} finita={finita} aiuto={aiuto}
      sguardo={Math.sign(scelta-(n-1)/2)}>
      {finita?'Che accordo!':fermo?'Una corda è al limite. Muovine un’altra.':
        'Trascina gli uccellini su o giù. Ogni coppia deve fare il numero in giallo.'}
    </Guida>
    <div className="teatro">
      <div className="arpa">
        <div className="somme" aria-label="Somme tra vicini">
          {obiettivi.map((x,i)=><div className={x===somme[i]?'esatta':''} key={i}
            style={{left:(i+1)/n*100+'%',width:100/n+'%'}}>
            <b>{x}</b>
            <span>{v[i]} + {v[i+1]}</span>
          </div>)}
        </div>
        <div className="architrave"><i/><i/></div>
        <div className="corde">
          {v.map((q,i)=><div className={'corda'+(scelta===i?' attiva':'')+(prossimo===i?' vicina':'')} key={i}>
            <i className="filo-arpa" style={{height:100*q/7+'%'}}/>
            <b className="capotasto">{q}</b>
            {[2,3,4,5,6].map(k=><span className="tacca" key={k} style={{top:k/7*100+'%'}}/>)}
            <button role="slider" aria-label={'Uccellino '+(i+1)} aria-valuemin={2} aria-valuemax={6}
              aria-valuenow={q} aria-valuetext={q+' punti, da 2 a 6'}
              className={'cante'+(suggerita?.i===i?' suggerita':'')} style={{top:q/7*100+'%'}}
              onPointerDown={e=>inizia(e,i)} onPointerMove={e=>muovi(e)}
              onPointerUp={e=>muovi(e,true)} onPointerCancel={()=>{presa.current=null;mostra(undefined)}}
              onFocus={()=>scegli(i)} onClick={e=>{if(!e.detail){scegli(i);pizzica(q)}}}
              onKeyDown={e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();applica(i,sposta(base,i,e.key==='ArrowDown'?1:-1))}}}>
              <Passero tono={i} n={q} verso={i<n/2?1:-1}/>
            </button>
          </div>)}
        </div>
      </div>
    </div>
    <div className="battiti">
      <p role="status">{fatti>0&&!finita&&!suggerita?fatti+'/'+(n-1)+' · ':''}{testo}</p>
      <div className="leve">
        {[-1,1].map(d=><button key={d} disabled={finita||!!corrente||sposta(v,scelta,d)[scelta]===v[scelta]}
          aria-label={d<0?'Alza':'Abbassa'} onClick={()=>modifica(d)}>{d<0?'↑':'↓'}</button>)}
        <button disabled={finita||storia.length<2||!!corrente} onClick={()=>{salva(storia.slice(0,-1));blocca(false);reagisci('pensa');suona('tap')}}>↶ Annulla</button>
      </div>
    </div>
  </>;
}
