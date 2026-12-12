# Due idee per fare 40

**Il momento da conservare è quello in cui hai già vinto e vuoi riprovare.** Con 16, 6 e 4 puoi fare 40 sia togliendo 6 a 16 e moltiplicando per 4, sia aggiungendo a 16 il prodotto di 6 e 4. La seconda soluzione cambia il modo di guardare la prima.

Studio del 12 dicembre 2026. Le osservazioni riguardano il sito prima della revisione. Le misure successive riguardano il motore locale. Nessuna prova con partecipanti esterni o telefoni fisici.

## La prima partita

Ho aperto [Gioca](https://matemagica-teal.vercel.app/gioca) e poi [il giro diretto](https://matemagica-teal.vercel.app/gioca?gioco=giro) in Chrome con touch e dimensioni simulate di iPhone 13. Ho annotato queste impressioni prima di leggere la storia del progetto e il codice. Il tempo comprende le pause per osservare e acquisire schermate.

- **5 secondi.** Premerei Gioca. Il gatto che tiene l’equilibrio promette un gesto comprensibile. «Due confronti e un bersaglio» prende senso solo durante il gioco.
- **30 secondi.** Il primo confronto, 4 × 4 o 9 + 6, funziona. Al secondo la richiesta cambia da maggiore a minore. Sbaglio apposta, vedo la bilancia inclinarsi e ottengo comunque il 6. La correzione è chiara. Qualunque cosa scelga, il problema seguente sarà lo stesso.
- **Prima vittoria.** Faccio (16 − 6) × 4. Provo a invertire i fattori e il gioco riconosce la stessa idea. Con 16 + 6 × 4 ottengo «Doppio centro!». Mostrerei a un amico le due uguaglianze affiancate.
- **5 minuti.** Ho finito tre giri e una partita di Sul filo. Il secondo e il terzo giro hanno solo una via. Ricaricando a metà del secondo ho dovuto rifare i confronti. In Sala giochi ho ritrovato una stella a zero accanto a 3/3 dopo diverse vittorie. Le ricompense mi aiutano poco a capire cosa posso scoprire domani.

## Quanto spesso tornava la sorpresa

Ho generato 400 progressi per ciascuna delle sei difficoltà del [Giro](../../src/giro/partita.ts), dal secondo giro in poi. Il primo è fisso. Il criterio precedente riconosceva gli scambi fra addendi o fattori, ma poteva accettare come diverse due riscritture della stessa differenza.

| Difficoltà | Tavole esaminate | Due vie secondo il vecchio criterio | Due idee distinte |
|---|---:|---:|---:|
| 0–2 | 1.200 | 41 | 41 |
| 3 | 400 | 134 | 52 |
| 4 | 400 | 135 | 49 |
| 5 | 400 | 137 | 44 |
| **Totale** | **2.400** | **447** | **186** |

Nelle tre fasce iniziali la sorpresa tornava appena **3,4 volte su 100**. Sul campione completo il valore è 7,75%. Le altre 261 tavole apparentemente doppie permettevano solo di riscrivere il conto. Ad esempio 9 − (5 − 2) e 9 + 2 − 5 hanno gli stessi termini con gli stessi segni.

## La scelta per Doppio centro

Il [nuovo motore](../../src/giro/doppio.ts) verifica ogni soluzione con tutte le tessere. Conserva i segni dei termini e distingue fattori e divisori, anche quando si spostano le parentesi. Le due letture del 40 restano diverse. L’indizio usa lo stesso criterio dopo ogni mossa. Se la prima idea è già riuscita, la esclude.

Le tavole sono selezionate in anticipo. Il telefono ne legge una per volta. In tutte le **823 tavole** ci sono almeno due idee e almeno due primi conti distinti. Nessun bersaglio si raggiunge omettendo una tessera, usando solo somme e differenze o solo prodotti e divisioni. Le tessere iniziali sono diverse, le divisioni esatte e gli intermedi interi positivi.

| Fascia | Tessere | Media della tessera più alta | Media delle vie distinte |
|---|---:|---:|---:|
| 0 | 3 | 15,7 | 2,00 |
| 1 | 3 | 32,6 | 2,00 |
| 2 | 3 | 52,2 | 2,01 |
| 3 | 4 | 9,6 | 3,61 |
| 4 | 4 | 12,6 | 2,43 |
| 5 | 4 | 15,7 | 2,00 |

Al passaggio a quattro tessere i numeri tornano piccoli e ci sono più uscite. Più avanti resta meno margine. Questa è una taratura di partenza. Dimensione dei numeri e quantità di soluzioni non misurano da sole la fatica di una persona.

- **Gioco libero.** Si parte dal 30 con 4, 5 e 10. Il 40 resta sulla bilancia. Seguono 137 gruppi di numeri esclusivi per fascia. Nessuna ripetizione del bersaglio in due turni consecutivi, anche variando difficoltà. Alla stessa difficoltà il ciclo si ripete dopo 137 partite.
- **Giornaliero.** La data civile seleziona la stessa terna per tutti, indipendentemente dal profilo. Le tre fasce si alternano in un ciclo di 411 giorni senza ripetere una terna. Il calendario riusa le terne del gioco libero, quindi giocando in entrambi si può ritrovare una tavola già vista. La tavola libera di apertura è esclusa.
- **Scorciatoie.** Sulle 411 terne la migliore ricetta fissa per posizione, moltiplicare le prime due tessere e sottrarre la terza, riesce 69 volte (16,8%). Ordinando per grandezza, la migliore è sottrarre il medio dal maggiore e moltiplicare per il minore, 123 volte (29,9%). Il controllo riguarda sequenze fisse. Resta possibile procedere per tentativi o richiedere aiuti.

## Quale altra decisione vale la pena provare

Ho simulato due alternative con i numeri, senza aggiungere altre modalità.

**Quale peso vuoi portare con te?** Tieni 6 e 4. Devi scegliere fra 4 × 4 e 9 + 6. Con meta 40 funziona solo il 16. Con meta 39 funziona solo il 15. Il confronto diventa una previsione. Su 411 terne, cambiando la prima tessera di una unità in più o in meno, 389 ammettono almeno un’alternativa distinta che rende il bersaglio impossibile. Su 58 c’è anche un’alternativa che continua a funzionare. I due gruppi possono sovrapporsi. Prima di dichiarare errata una scelta bisogna farla provare al risolutore. È il primo esperimento che farei dopo il doppio centro.

**Quali uccellini lasci sul filo?** Con 3, 4, 5, 6 e 7 servi due piatti, uno da 9 e uno da 10. Ciascun piatto ammette due coppie, ma se inizi con 3 + 6 ti manca la coppia per il 10. Servono 4 + 5 e 3 + 7. Fra tutte le cinquine distinte da 2 a 14 ho trovato 261 configurazioni con due obiettivi diversi e due coppie per obiettivo. Tutte hanno una sola assegnazione valida. La scorciatoia è bella, ma esaurisce la regola presto. La somma totale meno i due obiettivi rivela sempre l’uccellino da lasciare libero. La terrei come piccola scoperta occasionale.

## Cosa recuperare dagli altri giochi

Valutazione delle regole e dei generatori. Per il Giro e Sul filo include la prova diretta descritta sopra.

| Famiglia | Dove sta la scelta | Rischio dopo molte partite |
|---|---|---|
| Confronti e Stima lampo | Trovare una soglia che scarta un’opzione senza calcolare tutto. Funziona anche con rapporti e conversioni. | La scelta binaria lascia una possibilità alta di procedere a caso. |
| Numero bersaglio, Due strade e Divisori | Lavorare all’indietro da un fattore oppure costruire e correggere una stima. Confrontare due risultati sullo stesso telefono. | Una sola risposta spegne la curiosità su come ci sia arrivato l’altro. |
| Coppie, Bilancia e Arpa | Conservare risorse, cancellare pesi uguali, trovare più stati di equilibrio. | Se la prima coppia disponibile va sempre bene si smette di pianificare. |
| Quanto è grande?, Quadrato magico e Mini sudoku | Ricomporre un’area, dedurre un valore da quelli opposti, sfruttare un vincolo fra caselle. | Molti inserimenti obbligati dopo avere capito il passaggio interessante. |
| Catena, Trova la regola e Lampo misto | Anticipare un’operazione o riconoscere una successione. | Una sequenza finita può avere più continuazioni difendibili. Mostrare la regola attesa quando si rivela la risposta. |
| Cometa, Filo e Pianeti | Prevedere l’ordine degli urti, scegliere il punto di partenza, combinare periodi. | Lanciare a ripetizione può costare meno che ragionare sulla traiettoria. |

Dopo dieci partite cercherei il passaggio spontaneo dalla prova di un prodotto al ragionamento a ritroso. Dopo cento guarderei se si continua a cercare la seconda via anche senza premi aggiuntivi. Nel primo test con persone reali osserverei se scelgono il bis prima di suggerirlo, se spiegano in cosa differiscono le soluzioni e se ricordano il problema il giorno successivo.

## Come controllare le misure

Eseguire `node scripts/verifica-doppio.ts --confronto` per ripetere il confronto con il Giro. La [verifica](../../scripts/verifica-doppio.ts) rigioca 3.325 sequenze valide, comprese le equivalenti, su tutte le 823 tavole. Controlla il calendario anche sul 29 febbraio e confronta le equivalenze con due sostituzioni numeriche indipendenti a frazioni esatte. Il parametro `--catalogo` stampa le tavole rigenerabili con seme fisso.

Ho provato il solo motore compilato localmente nei browser sul Mac, con profili di telefono simulati. Su 822 tavole successive alla prima ho misurato il tempo entro cui si completa il 95% delle ricerche.

| Motore | Tutte le vie | Primo indizio alternativo |
|---|---:|---:|
| Chrome 159, profilo Pixel 5 | 0,4 ms | 0,2 ms |
| Chrome 159, CPU rallentata di quattro volte | 1,6 ms | 1,0 ms |
| WebKit 27.2, profilo iPhone 13 | 1,0 ms | 1,0 ms |

I tempi comprendono la ricerca matematica e risentono della precisione dell’orologio del browser. Rendering, animazioni, rete e tempi di pensiero vanno misurati separatamente.
