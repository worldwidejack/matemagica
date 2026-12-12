# Matemagica · Cosa fa venire voglia di un’altra partita?

**La prima partita dovrebbe finire con il telefono che passa di mano.** Il gatto apre una porta, chi gioca scopre un modo di fare 22 e chiede a chi ha accanto «Tu come ci sei arrivato?». È una promessa che si può provare in due minuti.

## Dove si perde il filo

Ho confrontato il codice, i disegni e tre schermate a 375 × 812 di [Matemagica del 23 novembre](https://github.com/worldwidejack/matemagica/tree/006921b) con i materiali ufficiali di sette altre app. Le proposte restano da provare con giocatori.

- **Prima di giocare.** «Perché sei qui?» è obbligatorio. La risposta viene salvata e poi rimane inutilizzata. Il [disegno della porta](../../public/intro/porta-1.webp) ha già tutto lo spazio blu che serve in alto per una sola istruzione. Sotto lasciamo visibili gli occhi, la zampa e la luce.
- **Al primo livello.** La mappa ripete due volte il nome dell’app. Il paesaggio comincia solo a 252 pixel dall’alto. Sostituire il secondo titolo con «Fai sbocciare il primo fiore» dà una ragione per premere. In partita aumentare il contrasto di «Spingi giù il più pesante», oggi più discreto dei tre indicatori in alto.
- **Dopo la vittoria.** [Risultato](../../src/engine/Risultato.tsx), tappa, fiamma e storia possono richiedere quattro conferme prima che il fiore sbocci. Mostriamo subito l’effetto sul paese. I dettagli restano consultabili nel profilo e nella collezione.
- **Alla fine del viaggio.** Il paese disegnato finisce a 40, il [percorso](../../src/content/sentiero.ts) conta 340 livelli. Al quarantesimo il gatto merita una scena finale. Le costellazioni possono diventare un bis, a scelta.

## Sette idee da mettere alla prova

| Fonte | Cosa fa | Cosa provare in Matemagica |
|---|---|---|
| [Duolingo Math](https://blog.duolingo.com/developing-math/) e [animazione](https://blog.duolingo.com/world-character-visemes/) | Si trascinano banconote per comporre una cifra. Il personaggio alterna attesa e reazione in base alla risposta. | Mentre premi, l’altalena cede sotto il dito. Quando si ferma, il gatto reagisce. Un solo movimento alla volta. |
| [Mathler](https://www.mathler.com/blog/nerdle-vs-mathler) | Ogni giorno un enigma. Il bersaglio si vede sopra la griglia dal primo tentativo. I colori lasciano traccia delle scelte precedenti. | Tenere il 22 fermo in vista. Lasciare un piccolo conto leggibile dopo ogni fusione, anche senza colore. |
| [Sumaddle](https://sumaddle.com/help-and-scoring/) | L’aiuto indica dove guardare, poi può mostrare e annullare una mossa. | Al primo aiuto illuminare due tessere utili. Lasciare a chi gioca il piacere di scegliere l’operazione. |
| [A Little to the Left](https://store.steampowered.com/app/1629520/A_Little_To_The_Left/) | Uno stesso gruppo di oggetti può ammettere più ordinamenti. Un gatto porta scompiglio. | Accettare ogni strada valida. Lasciare le marachelle del gatto ai momenti fra due turni, quando il piano di gioco è libero. |
| [Townscaper](https://www.townscapergame.com/) | La posizione di un blocco colorato decide se appare una casa, una scala o un arco. | A ogni vittoria il fiore resta aperto proprio lì. Tornando indietro si deve poter leggere la propria strada. |
| [Finch](https://help.finchcare.com/hc/en-us/articles/42149821015693-New-User-Guide) | Il personaggio torna da un’avventura con una storia. A volte scopre persino cosa gli piace. | Dopo Coppie al livello 5 il gatto porta la carta di Gauss. Le coppie che fanno 101 diventano il segreto appena scoperto. |
| [Puzzmo](https://blog.puzzmo.com/posts/2024/04/18/completion-sidebar-2/) | Nel riepilogo dà priorità ai progressi personali e sposta le statistiche dettagliate in secondo piano. | Mostrare un solo fatto interessante, per esempio «Tre di fila». Tenere il valore decimale della bravura dentro al motore. |

## Quanto deve cambiare ogni giorno?

Nel viaggio la difficoltà si adatta a chi gioca. Nella sfida in famiglia conviene bloccare la sequenza e il livello di difficoltà per tutti, così i conti si possono confrontare. Si perde un po’ di personalizzazione, si guadagna un argomento di conversazione. Il tentativo successivo vale come allenamento.

## Una prova da fare in due

**Fate 22 con 4, 5, 7 e 9.** Ciascuno gioca da solo sullo stesso telefono. Alla fine si scoprono entrambe le strade. Se coincidono, provate a trovarne un’altra insieme.

Il [risolutore del Bersaglio](../../src/games/bersaglio/logica.ts) conferma che servono almeno tre mosse. Due percorsi possibili sono `4 × 5 + (9 − 7)` e `9 × (7 − 4) − 5`. Anche il secondo giocatore può riuscirci senza vedere la prima risposta.

**Cosa osservare.** Il primo capisce come muovere le tessere senza spiegazioni? Il secondo riesce a cominciare senza vedere la soluzione? Dopo aver visto i conti, qualcuno cerca spontaneamente una terza strada? Quest’ultima è la prova più interessante.
