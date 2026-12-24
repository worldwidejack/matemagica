import { useRef, useState, type PointerEvent } from 'react';
import { suona } from '@/audio/sfx';
import { Micio } from '@/citta/Attori';
import type { PuzzleGame, PuzzleViewProps } from '@/engine/cartuccia';
import { aiuti, genera, opera, soluzione, testoPasso, verifica, type Op, type Passo, type RoundBersaglio } from './logica';
import './orbite.css';

type Pianeta = { id: number; n: number; nuovo?: boolean };
type Sistema = { pianeti: Pianeta[]; passi: Passo[] };
const segni: Op[] = ['+', '−', '×', '÷'];

/** Per sottrarre o dividere non importa in che ordine tocchi i due pianeti. */
function passoDi(a: number, op: Op, b: number): Passo | null {
  const [x, y] = op === '−' || op === '÷' ? [Math.max(a, b), Math.min(a, b)] : [a, b];
  const r = opera(x, op, y);
  return r === null ? null : { a: x, op, b: y, r };
}

function Vista({ round, onTry, locked }: PuzzleViewProps<RoundBersaglio, Passo[]>) {
  const iniziale = (): Sistema => ({pianeti:round.numeri.map((n,id)=>({id,n})), passi:[]});
  const [storia, aggiorna] = useState<Sistema[]>(()=>[iniziale()]);
  const {pianeti,passi} = storia[storia.length-1]!;
  const [scelti, scegli] = useState<number[]>([]);
  const [sopra, illumina] = useState<number>();
  const presa = useRef<{id:number; pid:number} | null>(null);
  const a = pianeti.find(p=>p.id===scelti[0]);
  const b = pianeti.find(p=>p.id===scelti[1]);
  const vinto = pianeti.some(p=>p.n===round.bersaglio);
  const indice = pianeti.findIndex(p=>p.id===(sopra??b?.id??a?.id));
  const guarda = indice<0?0:Math.sign(indice-(pianeti.length-1)/2);
  const scegliUno = (id:number) => {
    if (locked) return;
    suona('tap',.2);
    scegli(scelti.includes(id) ? scelti.filter(n=>n!==id) : scelti.length===2 ? [id] : [...scelti,id]);
  };
  const sotto = (e:PointerEvent<HTMLButtonElement>) => {
    const t = document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLButtonElement>('[data-pianeta]');
    return t ? Number(t.dataset.pianeta) : undefined;
  };
  const rilascia = (e:PointerEvent<HTMLButtonElement>) => {
    if (!presa.current || presa.current.pid!==e.pointerId) return;
    const {id} = presa.current;
    const altro = sotto(e);
    presa.current=null;
    illumina(undefined);
    if (locked || altro===undefined) return;
    if (id===altro) scegliUno(id);
    else {suona('tap',.4); scegli([id,altro]);}
  };
  const fondi = (p:Passo) => {
    if (!a || !b || locked) return;
    const id = Math.max(...pianeti.map(t=>t.id))+1;
    const nuovi = pianeti.filter(t=>t.id!==a.id).map(t=>t.id===b.id?{id,n:p.r,nuovo:true}:{...t,nuovo:false});
    const fatti = [...passi,p];
    aggiorna([...storia,{pianeti:nuovi,passi:fatti}]);
    scegli([]);
    if (p.r===round.bersaglio) onTry(fatti);
    else suona('combo', .3*passi.length);
  };
  const torna = (daCapo:boolean) => {
    if (locked) return;
    suona('tap');
    scegli([]);
    aggiorna(storia.slice(0,daCapo?1:-1));
  };
  return <section className={'fusione'+(vinto?' accesa':'')}>
    <div className="luna-gatto">
      <div className="lunatico">
        <Micio inGiro sguardo={indice<0?1:guarda}
          posa={vinto?'evviva':pianeti.length===1?'oops':b?'conta':a?'indica':'riposo'}/>
      </div>
      <div className="bagliore">
        <span>{vinto?'Eccolo!':'Arriva a'}</span>
        <strong>{round.bersaglio}</strong>
      </div>
    </div>
    <div className="satelliti">
      {pianeti.map(t=><button key={t.id} data-pianeta={t.id} disabled={locked}
        className={'satellite'+(t.nuovo?' fuso':'')+(sopra===t.id?' sfiorato':'')+(t.n>=10000?' grande':'')}
        style={{fontSize:t.n>=10000?'17px':t.n>=1000?'21px':undefined}}
        aria-pressed={scelti.includes(t.id)}
        onPointerDown={e=>{
          if(presa.current||e.button!==0) return;
          presa.current={id:t.id,pid:e.pointerId};
          e.currentTarget.setPointerCapture(e.pointerId);
          illumina(t.id);
        }}
        onPointerMove={e=>{if(presa.current?.pid===e.pointerId) illumina(sotto(e))}}
        onPointerCancel={()=>{presa.current=null;illumina(undefined)}}
        onPointerUp={rilascia}
        onClick={e=>{if(e.detail===0) scegliUno(t.id)}}
      >{t.n}</button>)}
    </div>
    <p aria-live="polite">{vinto?'Hai acceso la luna!':pianeti.length===1?'Quasi! Annulla e cambia segno.':
      b && a?'Come unisci '+a.n+' e '+b.n+'?':a?'Ora scegli un altro pianeta.':'Tocca due pianeti per unirli.'}</p>
    <div className="segni">
      {segni.map(op=>{
        const passo = a && b ? passoDi(a.n,op,b.n):null;
        return <button key={op} disabled={locked||!passo} onClick={()=>passo&&fondi(passo)}>{op}</button>
      })}
    </div>
    <div className="traccia">{passi.map((p,i)=><span key={i}>{testoPasso(p)}</span>)}</div>
    <div className="correggi">
      <button onClick={()=>torna(false)} disabled={locked||!passi.length}>↶ Annulla</button>
      <button onClick={()=>torna(true)} disabled={locked||!passi.length}>Ricomincia</button>
    </div>
  </section>;
}

export const numeroBersaglio: PuzzleGame<RoundBersaglio, Passo[]> = {
  id: 'bersaglio',
  mode: 'puzzle',
  title: 'Il Numero bersaglio',
  hint: 'Tocca due pianeti e scegli un segno per unirli. Fai apparire il numero della luna. Non serve usarli tutti.',
  generate: genera,
  View: Vista,
  check: verifica,
  aiuti,
  soluzione,
  roundPerPartita: 3,
  fluido: true,
};
