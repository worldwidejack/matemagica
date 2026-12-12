import {useEffect,useMemo,useRef,useState} from 'react';
import {Micio,Passero} from '@/citta/Attori';
import {Icona} from '@/ui/kit';
import {Suoni} from '@/ui/Suoni';
import {Coriandoli} from '@/ui/Coriandoli';
import {suona,strumento,vibra} from '@/audio/sfx';
import {useProfilo} from '@/profilo/store';
import {aperta,CHIAVE,gruppo,ISOLE,isola,leggi,prossima,raccolte,TITOLI,VOCI,type Spartito} from './regole';
import {Cometa} from './Cometa';
import {Filo} from './Filo';
import {Arpa} from './Arpa';
import {Eclissi} from './Eclissi';
import './concerto.css';

const giochi=[Cometa,Filo,Arpa,Eclissi];
const risultati=['Centro!','Un pesce!','Che armonia!','Tutti in cima!',
  'Che rimbalzo!','Una barca!','Che duetto!','Sincronizzati!',
  'Una cometa!','Sono io!','Che quintetto!','Eclissi perfetta!'];
const scoperte=['La cometa esce dalla sponda con lo stesso angolo con cui entra.',
  'I due punti con un numero dispari di fili sono la partenza e l’arrivo.',
  'A metà lunghezza la stessa corda suona un’ottava più in alto.',
  'Ogni pianeta conta a modo suo. Un giro intero lo riporta al punto di partenza.'];
export function Simbolo({n}:{n:number}){
  return <svg viewBox="0 0 42 42" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    {n===0?<><path d="M5 33L15 10L32 27M5 11H25"/><circle cx="32" cy="27" r="6" fill="currentColor"/></>:
    n===1?<><path d="M9 29L15 9L34 16L26 33L9 29L34 16"/>{[[9,29],[15,9],[34,16],[26,33]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3" fill="currentColor"/>)}</>:
    n===2?<><path d="M15 30V12L33 8V26M15 18L33 14"/><ellipse cx="10" cy="30" rx="5" ry="4" fill="currentColor"/><ellipse cx="28" cy="26" rx="5" ry="4" fill="currentColor"/></>:
    <g transform="rotate(-27 21 21)"><circle cx="21" cy="21" r="12"/><ellipse cx="21" cy="21" rx="20" ry="5"/></g>}
  </svg>;
}

function Frase({frase,voce}:{frase:number[];voce:number}){
  const [numero,riascolta]=useState(0);
  const [nota,accendi]=useState(-1);
  const muto=useProfilo(p=>p.muto);
  useEffect(()=>{
    // Ogni nota nasce dal gesto e resta riascoltabile. Se si cambia
    // pagina annulliamo il resto della frase, anche sui telefoni lenti.
    const distanza=Math.min(196,Math.round(1980/frase.length));
    const timer=frase.map((n,k)=>setTimeout(()=>{
      accendi(k);
      if(!muto)strumento(voce,n,0,.78);
    },185+k*distanza));
    timer.push(setTimeout(()=>accendi(-1),230+frase.length*distanza));
    return ()=>timer.forEach(t=>clearTimeout(t));
  },[frase,voce,numero,muto]);
  return <button className="partitura" aria-label="Riascolta le tue note"
    onClick={()=>riascolta(x=>x+1)}>
    <i aria-hidden>▶</i>{frase.map((grado,k)=>
      <b key={k} className={nota===k?'accento':''} style={{top:(10-grado)*2.65+'px'}}>♪</b>)}
  </button>
}

type Accesso='mappa'|'gioca';
export function Concerto({avvio,esci}:{avvio:Accesso;esci:()=>void}){
  const [s,aggiorna]=useState(leggi);
  const [pagina,vai]=useState(()=>Math.min(2,aperta(s)));
  const [i,gioca]=useState<number|null>(()=>avvio==='mappa'?null:prossima(s));
  const [aiuto,spiega]=useState(false);
  const [vinta,chiudi]=useState(false);
  const [premio,mostra]=useState(false);
  const [problema,memoria]=useState(false);
  const [nuova,sblocca]=useState(false);
  const [ripetuta,ripeti]=useState(false);
  const finale=aperta(s)===3;
  const atto=i===null||i===12?pagina:isola(i);
  const quanti=raccolte(s,atto);
  const n=Object.keys(s).length;
  useEffect(()=>{
    if(!vinta)return;
    const t=setTimeout(()=>mostra(true),800);
    return ()=>clearTimeout(t);
  },[vinta]);
  function apri(j:number|null,a=atto){
    vai(a);chiudi(false);mostra(false);spiega(false);sblocca(false);ripeti(j!==null&&!!s[j]);gioca(j);
    suona('tap');window.scrollTo(0,0);
  }
  function salva(melodia:number[]){
    if(i===null||vinta)return;
    // Raccogli anche i motivi trovati in un'altra scheda nel frattempo.
    const nuovo={...s,...leggi(),[i]:melodia};
    sblocca(aperta(nuovo)>aperta(s));
    try{localStorage.setItem(CHIAVE,JSON.stringify(nuovo));memoria(false)}catch{memoria(true)}
    aggiorna(nuovo);chiudi(true);vibra(26);suona('stella',2/3);
  }
  if(i===12)return <Finale s={s} esci={esci} mappa={()=>apri(null,Math.max(0,[0,1,2].find(a=>raccolte(s,a)<4)??2))}/>;
  if(i===null){
    const luogo=ISOLE[pagina]!;
    return <section className={'sinfonia atlante isola-'+pagina}>
      <header className="testata"><button aria-label="Torna al titolo" onClick={esci}><Icona nome="indietro"/></button>
        <strong>Il concerto della luna</strong><Suoni/></header>
      <div className="sfoglia">
        <button aria-label="Isola precedente" disabled={pagina===0} onClick={()=>apri(null,pagina-1)}><Icona nome="indietro"/></button>
        <div><small>Isola {pagina+1} di 3</small><h1>{luogo.titolo}</h1></div>
        <button aria-label="Isola successiva" disabled={pagina>=Math.min(2,aperta(s))} onClick={()=>apri(null,pagina+1)}><Icona nome="freccia"/></button>
      </div>
      <div className="alisei">
        <div className="incisione" style={{backgroundImage:'url(/concerto/'+luogo.scena+'.webp)'}}>
          {gruppo(pagina).map((j,k)=>{
            const [x,y]=luogo.punti[k]!;
            return <button key={j} className={'sigillo v'+k+(s[j]?' registrata':'')+(prossima(s)===j?' suona-ora':'')}
              style={{left:x+'%',top:y+'%'}} onClick={()=>apri(j)}
              aria-label={TITOLI[j]+(s[j]?' · completata':'')}>
              <Simbolo n={k}/><span>{TITOLI[j]}</span>{s[j]&&<i>✓</i>}
            </button>;
          })}
        </div>
      </div>
      <footer>
        <div className="fanfara">{VOCI.map((v,k)=><i key={v} className={s[pagina*4+k]?'piena':''}>♪</i>)}</div>
        <p>{quanti<3?(quanti===2?'Scegli un’altra prova':'Scegli '+(3-quanti)+' prove')+' per '+(pagina===2?'il finale.':'aprire la prossima isola.'):
          quanti===4?'Rigioca per trovare nuove varianti.':'L’ultima prova è facoltativa.'}</p>
        <button className="bottone-nota" onClick={()=>quanti<3?apri(prossima(s)):pagina<2?apri(null,pagina+1):apri(12)}>
          {quanti<3?'Gioca':pagina<2?'Prossima isola':'Dirigi il concerto'}<Icona nome="freccia"/>
        </button>
        {finale&&pagina<2&&<button className="rientra" onClick={()=>apri(12)}>Dirigi il concerto</button>}
      </footer>
    </section>;
  }
  const Gioco=giochi[i%4]!;
  const dopo=prossima(s);
  const passa=nuova&&atto<2;
  const prossimo=()=>passa?apri(null,atto+1):apri(dopo);
  return <section className={'sinfonia prova-nota colore-'+(i%4)}>
    <header className="testata">
      <button onClick={esci} aria-label="Torna al titolo"><Icona nome="chiudi"/></button>
      <button className="percorso" onClick={()=>apri(null)} aria-label="Mappa delle isole">
        <span>{ripetuta?'Bis · ':''}Isola {atto+1} di 3</span>
        <div className="fanfara">{VOCI.map((v,k)=><i key={v} className={s[atto*4+k]?'piena':i%4===k?'attuale':''}>♪</i>)}</div>
      </button>
      <Suoni/>
    </header>
    <h1>{TITOLI[i]}</h1>
    <Gioco key={i} bis={ripetuta} atto={atto} vinci={salva} aiuto={aiuto} finita={vinta}/>
    <div className="scelte">
      <button onClick={()=>apri(null)}><Icona nome="mappa"/>Cambia gioco</button>
      <button onClick={()=>{suona('tap');spiega(!aiuto)}} aria-pressed={aiuto}>✦ {aiuto?'Nascondi':'Indizio'}</button>
    </div>
    {premio&&<div className="applauso" role="dialog" aria-modal aria-label="Prova superata">
      <div className="accordo">
        <div className="maestro"><Micio umore="felice" salta/></div>
        <small>{nuova?atto===2?'Il concerto è pronto!':'Nuova isola!':ripetuta?'Nuova melodia':quanti===4?'Tutte le voci!':quanti+' di 3 per '+(atto===2?'il finale':'la prossima isola')}</small>
        <h2>{ripetuta&&i%4===1?'Un gioiello!':risultati[i]}</h2>
        <Frase frase={s[i]!} voce={i%4}/>
        <p>{problema?'Il browser non può salvare. I progressi restano in questa scheda.':scoperte[i%4]}</p>
        <button autoFocus className="bottone-nota" onClick={prossimo}>{passa?'Scopri l’isola':finale?'Dirigi il concerto':TITOLI[dopo]} <Icona nome="freccia"/></button>
        <button className="rientra" onClick={()=>apri(null)}>Scegli tu · {n}/12</button>
      </div>
      {nuova&&<Coriandoli quanti={72}/>}
    </div>}
  </section>;
}

function Finale({s,mappa,esci}:{s:Spartito;mappa:()=>void;esci:()=>void}){
  const [battito,metti]=useState(0);
  const [via,parti]=useState(true);
  const [spente,cambia]=useState<number[]>([]);
  const [rapido,accelera]=useState(false);
  const ultimo=useRef(-1);
  const muto=useProfilo(p=>p.muto);
  const tutte=Object.keys(s).length===12;
  const tracce=useMemo(()=>VOCI.map((_,k)=>[0,1,2].flatMap(a=>s[a*4+k]??[])),[s]);
  const periodo=rapido?172:246;
  useEffect(()=>{
    if(!via)return;
    const id=window.setInterval(()=>{
      if(!document.hidden)metti(b=>b+1);
    },periodo);
    return ()=>clearInterval(id);
  },[via,periodo]);
  useEffect(()=>{
    if(!via||muto||document.hidden)return;
    if(battito===ultimo.current)return;
    ultimo.current=battito;
    for(let k=0;k<4;k++){
      const voce=tracce[k]!;
      const divisione=[4,1,2,4][k]!;
      if(spente.includes(k)||!voce.length||battito%divisione)continue;
      const n=voce[(battito/divisione)%voce.length]!;
      strumento(k,n,0,k===1?.92:.63);
    }
  },[battito,via,muto,spente,tracce]);
  return <section className="sinfonia bis">
    <header className="testata"><button aria-label="Torna al titolo" onClick={esci}><Icona nome="chiudi"/></button>
      <strong>{tutte?'Tutte le 12 voci!':'Gran finale'}</strong><Suoni/></header>
    <h1>Il concerto della luna</h1>
    <p>{muto?'Attiva i suoni per ascoltare.':'Le tue mosse sono diventate musica.'}</p>
    <div className="ribalta">
      <div className="rosoni" style={{animationPlayState:via?"running":"paused"}}>
        {Array.from({length:24},(_,j)=><i key={j} style={{rotate:j*15+'deg',height:(via?38+10*Math.sin(j/3+battito*.6):38)+'%',background:['#fbd25e','#fa7658','#76dbdb'][j%3]}}/>)}
      </div>
      <div className="direttore" style={{rotate:(via?Math.sin(battito*.77)*7:0)+'deg'}}><Micio umore={via?'felice':'attento'} sguardo={battito%8<4?1:-1}/></div>
      {[0,1].map(k=><div key={k} className={'corista u'+k} style={{translate:'0 '+(via&&(battito+k)%2?'-29%':'0')}}><Passero verso={k?-1:1} tono={k}/></div>)}
    </div>
    <div className="pulpito">
      <p>Tocca gli strumenti per farli entrare e uscire.</p>
      <div className="tasti">{VOCI.map((v,k)=>{
        const attiva=!spente.includes(k), vuota=!tracce[k]!.length;
        const lampo=via&&attiva&&battito%[4,1,2,4][k]! === 0;
        return <button key={v} className={'v'+k+(lampo?' lampo':'')} disabled={vuota} aria-pressed={attiva&&!vuota} onClick={()=>{
          cambia(attiva?[...spente,k]:spente.filter(x=>x!==k));if(!attiva)suona('tap')
        }}><Simbolo n={k}/>{vuota?'Da trovare':v}</button>;
      })}</div>
      <div className="leve"><button onClick={()=>parti(!via)}>{via?'Pausa':'Riprendi'}</button>
        <button onClick={()=>accelera(!rapido)}>{rapido?'Più lento':'Più veloce'}</button></div>
      <button className="bottone-nota" onClick={tutte?esci:mappa}>{tutte?'Al titolo':'Trova le altre voci'}<Icona nome="freccia"/></button>
      {tutte&&<button className="rientra" onClick={mappa}>Cambia melodia</button>}
    </div>
  </section>;
}
