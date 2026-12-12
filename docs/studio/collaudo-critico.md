# Quando si interrompe una partita

**Il controllo più importante riguarda due schede aperte sulla bilancia.** Prima della correzione la seconda poteva cancellare un giro già vinto e assegnare punti per una partita già contata. Ora le due schede arrivano insieme al terzo giro.

Collaudo del 12 dicembre 2026 sulla versione locale di `/gioca`, durante le modifiche. Chrome 159 e WebKit 27.2 su Mac, con tocco e dimensioni dello schermo simulati. Profili locali isolati e data di Roma. I risultati sotto sono stati osservati in entrambi i motori.

## Prove da ripetere prima di pubblicare

| Prova | Risultato osservato dopo la correzione |
|---|---|
| Preparare 16 − 6 nel primo giro, aprire la bilancia in un’altra scheda e finire due giri nella prima | La seconda mostra il terzo giro. Restano 2 partite, 2 giri e 132 XP. Prima si poteva tornare a 1 giro, 3 partite e 218 XP. |
| Aprire il link del 12 dicembre, passare all’11, simulare il giorno successivo e scegliere «Gioca oggi» | Si apre il 13 dicembre con bersaglio 95. |
| Fare tre volte il tragitto dalla vittoria alla Sala giochi e di nuovo a Inizio | Il numero di voci nella cronologia resta stabile. |
| Aprire le regole e usare Indietro, poi riaprirle e premere Escape | Il gioco resta aperto e il focus torna a «Come si gioca». |
| Giocare (8 + 15) × 5 e iniziare il bis partendo dall’apertura con soli Tab e Invio | 12 pressioni contro le 43 precedenti, seguendo lo stesso percorso. |
| Aprire 0/3 nella Sala giochi | Tab e Maiusc+Tab restano nel pannello. Le frecce cambiano l’obiettivo. Escape restituisce il focus al contatore. La sfida parte con Invio. Verificato a 320 × 568, 390 × 844 e 1280 × 720. |
| Ruotare a 667 × 375 e toccare 8 | Tutte le operazioni sono visibili senza scorrere. |
| Negare l’accesso alla memoria a 375 × 667 | L’avviso resta sotto i comandi e il calcolo si conserva passando al gioco libero e tornando nella stessa scheda. |
| Rendere indisponibili condivisione e appunti | Compare il link alla partita con la data inclusa. Nessun messaggio inviato. |

## Copertura

Prima di leggere la storia del gioco e i sorgenti ho trovato entrambe le soluzioni del 115 e finito il primo giro sulla bilancia. Nelle prove successive un risolutore indipendente ha letto le tessere dal browser e calcolato le mosse. Per ciascun motore ho completato le sette giornate dal 6 al 12 dicembre con due soluzioni e ricaricato dopo ogni vittoria. L’archivio riportava sette doppi centri. Su un profilo separato ho concluso otto partite libere, con tre bis e tre passaggi a quattro tessere. Il profilo ha contato otto partite.

Ho aperto e richiuso le 14 voci della Sala giochi. A 320 × 568 nella prova dei classici bisognava scorrere per vedere tutti i comandi del Quadrato magico e di Trova la regola. Restano da provare un telefono fisico, VoiceOver e TalkBack, l’invio reale di un invito e il comportamento durante una sospensione del sistema. Le prove tra schede usano mosse successive e non garantiscono scritture atomiche simultanee.
