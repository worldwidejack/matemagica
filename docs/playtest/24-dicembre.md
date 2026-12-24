# Il giocatore dà il via

La schermata di partenza presenta il gesto, un esempio fisso, il numero di prove e l’eventuale limite di tempo. Solo **Inizia** genera il primo quesito. I 16 giochi del percorso condividono la stessa scheda, anche in Sala giochi e nella sfida. Dal secondo avvio l’esempio si riapre su richiesta. **Riprova** e **Rigioca** valgono già come avvio esplicito.

La vittoria resta visibile finché il giocatore decide di proseguire. Il pulsante indica numero e nome del gioco successivo. Tra capitoli si torna alla mappa. In pausa, anche passando in un’altra app, si fermano insieme il conto, le operazioni di Catena e il bonus di rapidità. Il tavolo rimane coperto fino a **Riprendi**. Ricaricando la pagina si ritorna alla scheda di avvio. Il salvataggio conserva le partite concluse.

| Prima del via | Livello superato | Cambio di gioco |
|---|---|---|
| ![Esempio delle figure](istruzioni.png) | ![Stelle e prossimo livello](vittoria.png) | ![Esempio dei confronti](prossimo.png) |

## Secondi per quesito

Valori allo stesso grado di difficoltà iniziale, con un esempio semplice per ciascun gioco. La durata è un limite, si procede appena si risponde. Dalla quarta apparizione resta il tempo di lettura e calcolo. Ogni riga si riferisce allo stesso esercizio nelle varie colonne.

| Gioco ed esempio | Prima | Primo incontro | Secondo | Terzo | Dal quarto |
|---|---:|---:|---:|---:|---:|
| L2 · Chi copre di più? · rettangoli | 6 | 10,5 | 8,5 | 7 | 6 |
| L3 · Chi è più grande? · un’operazione | 4,5 | 9 | 7,6 | 6,6 | 6 |
| L4 · Quanti cubi? · 4 visibili, nessuno nascosto | 8,4 | 12,9 | 10,9 | 9,4 | 8,4 |
| L8 · Stima lampo · calcolo | 4,2 | 8,5 | 7 | 6 | 5,2 |
| L10 · Catena · lettura di ciascun passaggio | 1,15 | 1,65 | 1,45 | 1,30 | 1,20 |
| L10 · Catena · risposta dopo tre operazioni | 4,5 | 8 | 6,8 | 6 | 5,5 |
| L16 · I due divisori · tabellina | 6 | 10 | 8,2 | 7 | 6 |
| Lampo misto · margine oltre il singolo gioco | 0 | +1,2 | +1,2 | +1,2 | +1,2 |

Sul filo (1), Numero bersaglio (5), Quanto è grande? (6), Lo specchio (7), Un solo tratto (9), Quadrato magico (12), Trova la regola (14), Bilancia (18) e Mini sudoku (22) restano senza timer. Le partite mantengono da 2 a 8 prove. Il debutto del Misto, nelle costellazioni, ora ha 5 quesiti.

### Come cambia la pressione

I valori seguenti si sommano alla colonna corrispondente. La difficoltà adattiva d varia da 0 a 10. I parametri sono in [tempi.ts](../../src/engine/tempi.ts).

- **Figure.** Si mantengono 0,35 s per grado. I lati obliqui valgono 1 s extra, prima 0,5 s.
- **Confronti.** Si mantengono 0,30 s per grado e 1,5 s per le divisioni. Un’espressione con più di due numeri ha 1 s in più, senza cumulo con la divisione.
- **Cubi.** La base è 7 s più 0,35 s per cubo. Ora ogni cubo nascosto concede altri 0,25 s fino a 2 s aggiuntivi. Tetto complessivo da 16 a 19 s.
- **Stime.** Prima si toglievano 0,12 s per grado, ora si aggiungono 0,15 s. Resto da 2,5 a 3 s extra, miglia da 1,2 a 1,5 s, temperatura da 1,8 a 2,2 s.
- **Catena.** Prima ogni grado toglieva 0,05 s a ciascuna voce, fino a 0,65 s. Ora moltiplicazioni o divisioni concedono 0,15 s extra a ogni voce della serie. Il tempo di risposta parte dopo la sequenza e guadagna 0,25 s per ogni operazione oltre la terza. Un tocco sull’anello basta.
- **Divisori.** Si mantengono 0,6 s per grado e 1,5 s sopra 500. I fattori meno immediati concedono altri 0,75 s.
- **Familiarità.** Il Viaggio usa le apparizioni precedenti nel percorso e conserva il margine nei tentativi ripetuti. La Sala usa le partite completate per gioco. La sfida quotidiana e il test di salto applicano a tutti il margine del secondo incontro. Il Misto usa la propria familiarità e concede tempo per il cambio di regola.

Il passaggio dal capitolo otto alla prima costellazione prima imponeva 6–9, salvo una pausa a 3–6,5. Ora la fascia ordinaria riparte da 3–6 e sale gradualmente verso 7–10. La fascia per familiarità limita sia il minimo sia il massimo. Una meccanica mai incontrata parte sempre da 0–2,5.

## Livelli e salvataggi

Sono rimasti 339 livelli, 68 tappe e 24 carte. L’Orsa Maggiore contiene le prove 41–44. Cassiopea comincia al 45. L’ordine delle costellazioni ereditato dipende dall’algoritmo di ordinamento del browser. Nelle prove sulla versione precedente il 44 era Mini sudoku su WebKit e Lo specchio su Chrome. Si scarta la quarta posizione originale dopo la generazione, mantenendo la sequenza sullo stesso browser. Restano gli altri incontri con entrambi i giochi.

| Profilo precedente | Destinazione |
|---|---|
| Completato il 43 | Nuovo 44, già 45, con la carta dell’Orsa |
| Completato il 44 | Stessa destinazione, stelle storiche conservate |
| Completato il 45 | Nuovo 45, già 46, prima prova di Cassiopea |
| Completato il 340 | Percorso completo, ultima prova rigiocabile al 339 |

Le chiavi v6 restano identiche. Il numero mostrato e la chiave di salvataggio sono separati. La chiave ritirata resta nel totale delle stelle di chi le aveva guadagnate. Il nuovo 44 usa L45 e non eredita vittorie fittizie. Una vecchia scheda aperta su L44 torna alla mappa. Nessun ricalcolo di XP, serie, statistiche o ricompense. Le medaglie delle tappe usano solo i primi 40 livelli.

## Verifiche ripetibili

Eseguire `npm run build`, `npm run lint`, `npm run verifica` e `npm run simula`. La simulazione storica usa il confronto su 20 domande e non misura la durata reale degli attuali livelli. Con la build in anteprima e Playwright disponibile, passare l’URL di /gioca ai programmi seguenti.

| Programma | Che cosa verifica |
|---|---|
| [verifica-tempi.ts](../../scripts/verifica-tempi.ts) | 707 casi a cinque gradi di familiarità, 16 debutti |
| [verifica-memoria.ts](../../scripts/verifica-memoria.ts) | Versioni 1–6, nove profili attorno al taglio e al finale, carte, stelle, salto e riapertura |
| [controlla-avvio.mjs](../../scripts/controlla-avvio.mjs) | 90 s di lettura simulati, pausa e cambio scheda simulato, scadenze, retry, cronologia, Catena, Sala e sfida |
| [controlla-viaggio.mjs](../../scripts/controlla-viaggio.mjs) | 52 ingressi, ingombri, uscite e salvataggi. Opzioni `--piccolo` e `--webkit` |
| [controlla-continuita.mjs](../../scripts/controlla-continuita.mjs) | Partite a tocco, carte, navigazione e passaggi di capitolo |
| [controlla-offline.mjs](../../scripts/controlla-offline.mjs) | Riapertura senza rete, prima partita e ritorno |

## Prossimo playtest

Su un telefono fisico, far giocare senza suggerimenti. Al 2 osservare se è chiaro cosa contare. Al 4 verificare che sia chiaro dove sono i cubi nascosti. Al 10 distinguere una sequenza letta troppo in fretta da un errore di calcolo. Ripetere una prova nota e controllare se il passaggio aggiuntivo pesa. Misurare quanto dura davvero ogni partita e quante vite si perdono per tempo scaduto.
