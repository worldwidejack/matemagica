# Matemagica · audit tecnico del 12 dicembre 2026

**Il problema più costoso all’apertura era il lavoro fatto in anticipo per altre schermate. Il rischio più serio per chi aveva già giocato era perdere i dati dopo una scrittura fallita.** La base React e TypeScript, i generatori indipendenti dalla vista e il profilo locale si possono conservare. Non occorre cambiare motore grafico per risolvere questi problemi.

Il riferimento iniziale è il commit `6351bb7`. I test dei componenti qui sotto usano una copia locale isolata di quella revisione con le sole modifiche a Mini sudoku, profilo e motori classici. I valori iniziali del pacchetto provengono dalla build trovata all’avvio. Le prove sul sito aggiornato e sull’APK vanno tenute separate.

## Come si sono accumulati i costi

| Passaggio in Git | Conseguenza da controllare |
|---|---|
| `99aaf3b` e interventi successivi | Mini sudoku ha due risolutori. Unicità e difficoltà sono requisiti distinti. |
| `c5c6375` | La stessa build serve PWA e Android. Il contratto Android è un sito locale alla radice, condivisione e vibrazioni passano dal contenitore. |
| `cde9481` e `338a79c` | La città si è aggiunta alle mappe precedenti. Il percorso `/gioca` permette di evitare la copia di ingresso conservata da vecchie installazioni. |
| `31feeef`, `344be8c` e `6351bb7` | Concerto, guide e Giro convivono con i classici. Il Giro era ripetibile dal seme, si perdevano però le mosse già fatte. |

### Caricamento e memoria

- Gli script e gli stili collegati direttamente dall’HTML originale pesavano **677.118 byte**, circa **209.226 byte gzip** comprimendo separatamente i quattro file con Node. Il risultato esclude immagini, font, HTML e lavoro del service worker.
- Le **83** voci del catalogo offline pesavano **7.722.869 byte** prima della compressione HTTP. Ho ricalcolato le 83 firme SHA-256 e tutte coincidevano. Fra queste risorse c’erano 1.206.216 byte di `paese`, 666.238 di `isole`, 323.580 di `intro` e 1.147.690 del concerto. Separare i moduli JavaScript riduce soprattutto il lavoro all’apertura. Per alleggerire anche l’installazione offline bisogna intervenire sul catalogo o sui file generati.
- A 1,5 secondi dall’avvio `App` chiamava `precaricaFogli()` anche senza entrare nei classici. I sette atlanti hanno un costo teorico di **71,55 MiB** se decodificati insieme in RGBA a 4 byte per pixel. È una stima dalle dimensioni dei fogli, non una lettura della memoria GPU. Il precaricamento globale era evitabile.
- Dalle due entrate `main` e `prova` il grafo degli import non raggiungeva `ui/Benvenuto.tsx`, `ui/Luogo.tsx` e `games/_comune/Tastierino.tsx`. Questi file non spiegano il peso scaricato. Le due mappe dietro `?paese` e `?isole`, invece, erano direttamente importate dalla navigazione principale. Le classi Tailwind di vecchie viste e pagine di prova possono ancora far crescere il CSS.
- Il registro dei classici importa le viste di tutti i giochi per ricavare anche solo un titolo. Conviene caricare l’intera sala come modulo separato. Dividere ogni cartuccia richiederebbe una gestione degli errori di rete su ogni ingresso, da valutare solo con nuove misure.

### Dipendenze e distribuzione

Nel progetto iniziale `npm ls --depth=0` ha risolto 14 dipendenze dirette, fra cui React e React DOM 19.2.8, Zustand 5.0.15, Tailwind 4.3.3, TypeScript 6.0.3 e Vite 8.2.2. Il controllo `npm audit` eseguito durante il lavoro ha segnalato due pacchetti della catena di compilazione da aggiornare, Vite 8.2.2 e source-map-js 1.2.1, quest’ultimo transitivo da Tailwind e PostCSS. Il dato riguarda quel lockfile intermedio. Ripetere il controllo sul lockfile distribuito. Il sito statico non esegue il server di sviluppo.

Vite genera un catalogo firmato dai byte dei file. Il worker installa la cache intera prima di attivarsi e tenta una navigazione in rete per 3,5 secondi prima di ripiegare sull’HTML locale. Due casi meritano un controllo a ogni uscita.

1. Un documento già aperto può richiedere un modulo differito della versione precedente dopo la sostituzione della cache. Verificare che un aggiornamento fallito non lasci la persona davanti a una pagina vuota.
2. Una risorsa pubblica con nome fisso può ancora provenire dalla vecchia cache durante l’aggiornamento. Per immagini che cambiano geometria, usare un nuovo nome. Per verificare l’uscita confrontare il catalogo pubblicato, il codice collegato dall’HTML e le firme dei file.

La build di prova Android include i file locali della build web, esclude il service worker e aggiunge `share.js`. L’origine locale HTTPS e il pacchetto di prova devono restare stabili per ritrovare il profilo. La WebView blocca carichi di rete e file locali esterni all’app. Per verificare un aggiornamento, installare sul pacchetto esistente con la stessa firma e provare Indietro, area di sistema, condivisione e riavvio senza rete. Nessuna prova fisica Android o iPhone in questo audit.

## Mini sudoku

Il profilo CPU iniziale su 15.000 generazioni nelle fasce 5, 7, 8, 9 e 10 attribuiva circa il 45% dei campioni direttamente a `risolvi`. La verifica esaustiva finale non era il collo di bottiglia. A ogni indizio tolto il gioco ricostruiva troppe liste e ripeteva ragionamenti già disponibili.

Nel [generatore](../../src/games/sudoku/logica.ts) le intersezioni fra righe, colonne e riquadri vengono calcolate una volta per formato. Una maschera di bit per casella conserva i soli candidati attivi. Nelle cancellazioni iniziali si possono ricostruire in un passo anche gli indizi che hanno una sola posizione possibile in una delle tre unità. Sulla griglia finale rimangono il risolutore umano e la verifica indipendente dell’unicità. Gli aiuti riusano il percorso già calcolato, con una chiave debole che può essere liberata insieme allo schema.

Il ripiego precedente ritentava senza limite, riducendo anche le regole della fascia. Ora dopo 128 tentativi resta disponibile una griglia generata con un seme verificato per ogni combinazione ammessa di formato, fascia e segni. Il primo esperimento con limite 64 usava la riserva una volta su 44.000 schemi. Con 128 la verifica completa passa senza usarla.

### Confronto a parità di sequenza

Node 26.9.0 su Mac ARM64. Per ogni fascia, dopo 100 giri di riscaldamento, 500 semi da 0 a 499. Vecchio e nuovo alternati sullo stesso processo. Tempi di parete della sola generazione in millisecondi, senza i controlli esterni. Sui 2.500 casi misurati i due generatori hanno restituito schemi identici a parità di seme. Il dato non implica che ogni possibile seme sia identico fra le versioni.

| Fascia | Mediana iniziale | Mediana nuova | 99° percentile iniziale | 99° percentile nuovo |
|---|---:|---:|---:|---:|
| 5 | 0,227 | 0,147 | 1,619 | 0,898 |
| 7 | 0,236 | 0,134 | 1,721 | 0,861 |
| 8 | 0,544 | 0,233 | 3,385 | 1,394 |
| 9 | 0,669 | 0,299 | 4,192 | 2,119 |
| 10 | 0,918 | 0,397 | 8,919 | 3,466 |

Con il Mac impegnato anche altri processi sospendono il calcolo. In una prima esecuzione della versione iniziale si è visto un picco di 256 ms perfino nella fascia 0. Per questo la tabella confronta le due versioni nello stesso processo. Non è una promessa di fluidità su tutti i telefoni.

- `node scripts/verifica-sudoku.ts` ha verificato **44.000** griglie in **24,6 s**, inclusi i risolutori indipendenti del test. Nessun errore e nessun ripiego. In fascia 10 la generazione media è stata 0,90 ms, con massimo 57,0 ms. Le soglie esistenti di 5 ms medi e 150 ms massimi sono rimaste invariate.
- `node scripts/verifica-sudoku-carico.ts` ha trovato 500 schemi diversi su 500 in ognuna delle cinque fasce provate. Verifica anche le riserve, tre sorgenti casuali bloccate per fascia, riproducibilità e coerenza degli aiuti con una nuova soluzione della stessa griglia.

## Salvataggi e accessibilità

La chiave `matemagica-profilo` resta alla versione 6. La [lettura del profilo](../../src/profilo/store.ts) controlla i campi anche se la versione è già attuale. Le azioni dello store arrivano dal codice. Una scheda aperta riceve gli aggiornamenti dell’altra tramite evento `storage`. Questo riduce le sovrascritture accidentali, ma non offre transazioni per due partite salvate esattamente insieme.

La [memoria](../../src/profilo/memoria.ts) separa il profilo dalle stringhe delle altre modalità. Se la quota è piena la modifica rimane disponibile nella scheda e viene mostrato un avviso. Al successivo salvataggio della stessa chiave la scrittura viene ritentata. Se la prima lettura è negata, la scheda evita di sovrascrivere valori sconosciuti. A ogni salvataggio del profilo riuscito viene tentata una singola copia locale. Se il JSON principale è illeggibile si tenta il recupero dalla copia. Senza copia si conserva il testo originale prima di ripartire. Una versione futura resta in sola lettura. Cancellare i dati dell’origine elimina anche la copia locale.

`node scripts/verifica-memoria.ts` ha verificato profili sintetici da v1 a v6, conservazione di XP, carte, stelle e preferenze, quota esaurita, accesso negato, JSON troncato con e senza copia, valori parziali, reset e versione futura. I salvataggi del concerto e dei tavoli hanno chiavi distinte. Le prove della migrazione del profilo non attestano la correttezza degli altri formati.

### Prove nel browser

Chrome 159 e WebKit 27.2, automazione con puntatore touch e tastiera su Mac. Apertura online da server locale, attesa dell’installazione del worker, disconnessione simulata e ricarica. Nessun dispositivo fisico.

- A 320 × 568 il vecchio Sudoku 6 × 6 occupava 333 px, con 6,5 px tagliati per lato e i comandi sotto il bordo inferiore. La [vista aggiornata](../../src/games/sudoku/index.tsx) misura lo spazio disponibile. La griglia ora è larga 285 px e i comandi terminano a 552 px, anche con le disuguaglianze. Controllate anche le misure 360 × 640, 375 × 812 e 430 × 932.
- Una partita completa di cinque griglie 6 × 6 per motore, risolte da un secondo algoritmo leggendo gli indizi e i segni dal DOM. Provati errore intenzionale, correzione, tocco, tastiera, riprova, uscita e ricarica offline. Su entrambi i motori il profilo simulato è passato da 162 a 163 partite e da 7.794 a 7.892 XP. Durante le prove WebKit poteva applicare il tocco di apertura anche al numero appena comparso. La scelta ora richiede un nuovo contatto o un comando da tastiera.
- Nei due motori sono stati verificati aggiornamento fra due schede, ripristino da copia dopo JSON danneggiato, quota simulata e accesso allo storage negato. Anche con accesso negato il primo confronto del Giro ha accettato una risposta.
- Il movimento ridotto sopprime la scossa e lascia leggibile l’errore. La durata CSS globale di 0,01 ms nascondeva anche la barra dei classici a tempo. In Chi è più grande, dopo circa 1,27 s su 4,5 s, la barra misurava 274 px su 343 con movimento ridotto a passi e 245–246 px con movimento continuo su entrambi i motori.

Restano da verificare con persone reali la lettura con VoiceOver e TalkBack, la raggiungibilità della corolla con una sola mano e il comportamento durante chiamate o sospensioni del sistema. Le simulazioni non misurano il comfort fisico o il consumo della batteria.

## Verifica integrata

La build finale locale usa Vite 8.4.2. I due file iniziali di codice e stili pesano 373.877 byte, 111.860 byte gzip con lo stesso metodo iniziale. Il catalogo offline contiene 35 file per 5.540.982 byte. Le riduzioni rispetto all’inizio sono circa il 47% sul primo pacchetto compresso e il 28% sui byte dell’installazione offline. Il catalogo comprende anche la Sala. I giochi storici vengono eseguiti solo all’apertura. La firma di ogni risorsa è stata ricalcolata. La cache completa e la ripresa fuori rete di quotidiano, Sala e bilancia sono state provate con Chrome e WebKit. Il controllo finale sulle dipendenze non ha dato segnalazioni.

Sull’emulatore Android è stata installata la versione 1.1.0 sopra il pacchetto di prova. Dopo aver riaperto una partita su 120 e 5 è stato completato il 115 in modalità aereo con due formule e passaggio del telefono. L’emulatore ha mostrato anche un avviso di attesa dell’interfaccia di sistema all’avvio. Le velocità osservate in emulazione su una macchina impegnata non sono rappresentative di un telefono.

Il controllo di 44.000 sudoku conserva il limite di 5 ms in media e 150 ms al massimo. Registra anche il tempo di CPU del thread del generatore per distinguere una pausa del sistema dal calcolo. In una prova locale sotto carico due generazioni hanno superato la soglia, rispettivamente 162,2 e 175,3 ms trascorsi contro 0,9 e 5,8 ms di CPU. In altre esecuzioni sotto carico sono comparse ulteriori pause. La correttezza matematica e i tempi sono misure separate. La [verifica delle modifiche](../../.github/workflows/verifica.yml) esegue il medesimo comando in un ambiente Linux pulito su ogni pull request verso main.
