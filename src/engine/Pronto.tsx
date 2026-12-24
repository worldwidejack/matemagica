import { useState } from 'react';
import { Icona } from '@/ui/kit';
import { Suoni } from '@/ui/Suoni';
import { useProfilo } from '@/profilo/store';
import { Segno } from '@/viaggio/Segno';
import type { GameId } from './cartuccia';
import { PARTITA } from './regole';
import './pronto.css';

// Esempi editoriali fissi. Nessun accesso a generatore, seme o risposta della partita.
const guida: Record<GameId, [string, string, string]> = {
  stormo: [
    'Tocca gli uccellini che insieme fanno il numero sulla luna. Ritocca un uccellino per toglierlo.',
    '2 + 6 = 8', 'Per fare 8 scegli il 2 e il 6.',
  ],
  spazio: [
    'Tocca la figura che copre più quadretti. Conta anche i pezzi di quadretto.',
    '10 > 6', 'La figura a L copre 10 quadretti. Quella gialla ne copre 6.',
  ],
  'piu-grande': [
    'Confronta i due risultati. Tocca il lato che vale di più per farlo scendere.',
    '9 + 1  <  4 × 3', 'A destra ottieni 12. A sinistra solo 10.',
  ],
  cubi: [
    'Somma le altezze delle colonne e tocca il totale. Conta anche i cubi nascosti.',
    '1 + 2 + 1 = 4', 'Sotto il cubo in alto ce n’è un altro.',
  ],
  bersaglio: [
    'Tocca due pianeti, poi un segno. Usa il risultato per raggiungere il numero sulla luna.',
    '4 × 3 → 12  ·  12 − 2 → 10', 'Per fare 10 puoi fermarti qui, anche se restano pianeti.',
  ],
  aree: [
    'Tocca la griglia in basso per spostare l’angolo del rettangolo. Quando copre la stessa area della figura, premi Fatto.',
    '4 × 3 = 6 × 2', 'Forme diverse, 12 quadretti ciascuna.',
  ],
  specchio: [
    'Tocca le caselle dalla parte opposta, alla stessa distanza dalla linea. Se vedi un punto, fai mezzo giro attorno al punto.',
    '■ □ ┊ □ ■', 'Due posti a sinistra diventano due a destra.',
  ],
  stima: [
    'Arrotonda i numeri a mente. Tocca la risposta più vicina al risultato.',
    '49 × 6 ≈ 300', 'Per andare veloce usa 50 al posto di 49.',
  ],
  tratto: [
    'Tocca il punto di partenza, poi i punti collegati. Percorri ogni linea una sola volta.',
    'A → B → C → A', 'Puoi tornare su un punto passando da una linea nuova.',
  ],
  catena: [
    'Parti dal primo numero. Fai ogni operazione sul risultato precedente, poi tocca l’anello con il totale.',
    '6 → + 2 → × 3', 'Prima arrivi a 8, poi a 24.',
  ],
  quadrato: [
    'Tocca una casella vuota e poi una tessera. Righe, colonne e diagonali devono dare la somma indicata.',
    '8 + 1 + ? = 15', 'Per chiudere questa riga scegli il 6.',
  ],
  regola: [
    'Scopri come cambiano i numeri. Digita quello che viene dopo e premi OK.',
    '3   6   12   24   ?', 'Qui ogni numero raddoppia. Il prossimo è 48.',
  ],
  divisori: [
    'Tocca un numero che divide il cristallo senza lasciare resto. Basta trovarne uno.',
    '28 ÷ 7 = 4', 'Il 7 va bene perché 7 × 4 fa proprio 28.',
  ],
  bilancia: [
    'I due piatti pesano uguale. Usa tutte le bilance per ricavare il peso della forma richiesta. Digitalo e premi OK.',
    '▲ + ▲ = 10', 'Due forme uguali pesano 10, quindi una pesa 5.',
  ],
  sudoku: [
    'Tocca una casella e scegli un numero. Usa ogni cifra una volta sola per riga, colonna e riquadro.',
    '1   4   □   2', 'Qui manca il 3. Se c’è un segno, la punta guarda il numero minore.',
  ],
  misto: [
    'A ogni turno cambia gioco. Tocca la figura più grande, il totale dei cubi, il valore maggiore o la stima più vicina.',
    'Catena  ·  5 → + 3 → × 2', 'Quando appare Catena, tieni il conto e tocca il totale. Qui è 16.',
  ],
  coppie: [
    'Unisci con il dito due numeri che rispettano la regola. Qualche numero può restare solo.',
    '7 + 4 = 11', 'Se la somma richiesta è 11, unisci il 7 e il 4.',
  ],
};

type Props = {
  gioco: GameId;
  titolo: string;
  etichetta?: string;
  nelViaggio?: boolean;
  totale: number;
  aTempo?: boolean;
  onVia: () => void;
  onEsci: () => void;
};

export function Pronto({ gioco, titolo, etichetta, nelViaggio, totale, aTempo, onVia, onEsci }: Props) {
  const noto = useProfilo((p) => !!p.stat.partitePerGioco[gioco] || p.spiegazioniViste.includes(gioco));
  const [mostra, esempio] = useState(!noto);
  const [gesto, conto, spiegazione] = guida[gioco];
  function inizia() {
    const p = useProfilo.getState();
    if (nelViaggio && !p.benvenuto.fatto) {
      p.completaBenvenuto(p.benvenuto.motivo ?? '', p.benvenuto.obiettivo);
    }
    p.segnaSpiegazione(gioco);
    onVia();
  }
  return (
    <main className="vi vi-pronto" data-intro={gioco} aria-labelledby="titolo-prova">
      <div className="vi-corpo">
        <header className="vi-header">
          <button onClick={onEsci} aria-label="Esci"><Icona nome="chiudi" /></button>
          <small>{etichetta}</small>
          <Suoni />
        </header>
        <div className="vi-istruzioni">
          <Segno gioco={gioco} />
          <small>{noto ? 'Come si gioca' : 'Nuovo gioco'}</small>
          <h1 id="titolo-prova">{titolo}</h1>
          <p>{gesto}</p>
          {mostra ? (
            <div className="vi-esempio">
              <small>Esempio</small>
              <strong>{conto}</strong>
              <p>{spiegazione}</p>
            </div>
          ) : (
            <button className="vi-rivedi" onClick={() => esempio(true)}>Rivedi l’esempio</button>
          )}
        </div>
        <div className="vi-bottom">
          <button className="vi-gioca" onClick={inizia} aria-label="Inizia" aria-describedby="regole-prova">
            <span>
              <small id="regole-prova">
                {totale} {gioco === 'stormo' ? 'equilibri' : aTempo ? 'quesiti' : 'rompicapi'}
                {aTempo ? ' · A tempo · ' + PARTITA.vite + ' vite' : ' · Senza timer'}
              </small>
              <strong>Inizia</strong>
            </span>
            <i><Icona nome="freccia" className="size-8" /></i>
          </button>
        </div>
      </div>
    </main>
  );
}
