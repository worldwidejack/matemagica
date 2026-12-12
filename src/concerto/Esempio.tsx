import {useEffect,useState} from 'react';
import {menoMovimento} from '@/anim/orologio';
import {Passero} from '@/citta/Attori';

// Esempi illustrati con numeri diversi dalla prova. Il dialogo si apre
// su richiesta e lascia intatte le mosse già fatte.
const esempi=[
  ['Conta nell’ordine del tiro', 'Trascina sul cielo o usa le frecce. Guarda sotto la cometa in che ordine toccherai le stelle illuminate.',
    'Parto da 5. Con +2 arrivo a 7. Poi ×2 raddoppia il 7 e fa 14. Quando il conto torna, premi Lancia.'],
  ['Una volta per filo', 'Tocca un numero dispari per partire. Poi tocca una stella vicina seguendo un filo tratteggiato. Puoi anche trascinare.',
    'Il numero conta i fili ancora liberi. A ogni passaggio scende di 1 su entrambe le stelle. Puoi tornare su una stella usando un altro filo.'],
  ['Dai un punto al vicino', 'Trascina un uccellino su o giù. Se scende di una tacca guadagna 1 e il vicino di destra perde 1. L’ultimo è collegato al primo.',
    'In alto trovi la somma da ottenere per ogni coppia. Qui sposto un punto dal 5 al 2. Il totale dei due resta 7, ma cambia la somma con il terzo!'],
  ['Un salto per tutti', 'Tocca i numeri per far avanzare tutti i pianeti in senso orario. Ogni tasto si usa una sola volta. Devi farli arrivare insieme in cima.',
    'Se mancano 2 passi e il giro è di 5, puoi fare 2, 7 oppure 12 passi. Trova un totale che funzioni su ogni orbita.'],
];
const fasi=[['5','5 + 2 = 7','7 × 2 = 14'],['3 fili e 2 fili','Accendo il filo','2 fili e 1 filo'],
  ['5 + 2 = 7','−1        +1','4 + 3 = 7'],['Mancano 2 passi','+2','2 + 5 = 7 passi']];
export function Esempio({gioco}:{gioco:number}){
  const [fase,avanza]=useState(menoMovimento()?2:0);
  useEffect(()=>{
    if(menoMovimento())return;
    const id=setInterval(()=>avanza(f=>(f+1)%3),1300);
    return ()=>clearInterval(id);
  },[]);
  const [titolo,gesto,trucco]=esempi[gioco]!;
  return <>
    <h2>{titolo}</h2><p>{gesto}</p>
    <div className="lavagna" aria-hidden>
      <svg viewBox="0 0 280 90" fill="#ffda59" fontSize="22" textAnchor="middle" fontWeight="950">
        {gioco===0&&<>
          <path d="M37 45H243" stroke="#fff3c9" strokeWidth="4" strokeDasharray="3 7"/>
          {['5','+2','×2'].map((testo,i)=><g key={i} transform={'translate('+(40+100*i)+' 45)'}>
            <circle r="26" fill={i<=fase?'#ffd053':'#152b60'} stroke="#fed863" strokeWidth="2"/>
            <text fill={i<=fase?'#10143d':'#fff2cd'} y="8">{testo}</text>
          </g>)}
          <path className="es-muovi" style={{transform:'translateX('+100*fase+'px)'}} d="M30 2H50L40 15Z"/>
        </>}
        {gioco===1&&<>
          <path d="M15 5L85 45L15 85 M201 45L265 85" stroke="#fff" strokeWidth="3" strokeDasharray="5 6" fill="none"/>
          <path d="M85 45H201" stroke={fase?'#ffd053':'#fff'} strokeWidth={fase?7:3} strokeDasharray={fase?undefined:'5 6'}/>
          {[3,2].map((n,i)=><g key={n} transform={'translate('+(85+116*i)+' 45)'}>
            <circle r="26" stroke={fase||!i?'#ffd053':'#98ebeb'} strokeWidth="4" fill="#111641"/>
            <text y="8">{n-(fase?1:0)}</text>
          </g>)}
        </>}
        {gioco===2&&[0,1].map(i=>{
          const numero=(i?2:5)+(fase?(i?1:-1):0);
          return <g key={i} transform={'translate('+(85+i*110)+' 0)'}>
            <path d="M0 0V90" stroke="#ffcf63" strokeWidth="3"/>
            <g className="es-muovi" style={{transform:'translate(-26px,'+((numero-2)*11+3)+'px)'}}>
              <svg width="52" height="52"><Passero tono={i} n={numero}/></svg>
            </g>
          </g>
        })}
        {gioco===3&&<g transform="translate(140 45)">
          <circle r="36" fill="none" stroke="#ffc954"/>
          {[0,1,2,3,4].map(j=><circle key={j} cy="-36" r={j?4:9} transform={'rotate('+(72*j)+')'}/>)}
          <text y="8">5</text>
          <g className="es-muovi" style={{transform:'rotate('+[-144,0,360][fase]+'deg)'}}>
            <circle cy="-36" r="8" fill="#63ffdf" stroke="#fff" strokeWidth="2"/>
          </g>
        </g>}
      </svg>
      <strong>{fasi[gioco]![fase]}</strong>
    </div>
    <p>{trucco}</p>
  </>;
}
