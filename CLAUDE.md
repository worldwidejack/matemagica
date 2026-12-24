# CLAUDE.md — Matemagica

> Leggi questo file all'inizio di ogni sessione, prima di toccare codice.
> Aggiorna "Stato" (qui e in `_STATO.md`) alla fine di ogni sessione, prima del merge.

---

## Stato

**24 dicembre 2026 · Playtest e avvio manuale.** [Confronto dei tempi e prove](docs/playtest/24-dicembre.md). I 16 giochi del Viaggio hanno una scheda con avvio esplicito, esempio indipendente e ripetizione rapida. I timer in `src/engine/tempi.ts` tengono conto di gioco, familiarità e complessità. Un’interruzione ferma anche la sequenza di Catena. La quarta prova dell’Orsa Maggiore è rimossa. 339 livelli, 68 tappe, 24 carte. Usare `livelliTappa` e `livello.numero` per la UI, `livello.id` per i salvataggi v6. L45 è ora il numero 44. Non cambiare il sort storico senza un piano per l’ordine già giocato nei diversi browser. Aggiornati i controlli di continuità e aggiunto `scripts/controlla-avvio.mjs`. Da misurare sul telefono la durata delle partite e le perdite di vite per tempo scaduto.

**24 dicembre 2026 · Geometria prima, partite corte.** Jack: Coppie «boring as hell», geometria prima, meccaniche semplici, nessun livello lungo. Coppie magiche è nascosta: codice e id `coppie` restano, ma non compare più in sentiero, Giochi, Lampo misto e sfida. Quattro giochi nuovi a tocco: `spazio` (Chi copre di più?), `cubi` (Quanti cubi?), `specchio` (Lo specchio), `tratto` (Un solo tratto). Sentiero riordinato in `src/content/sentiero.ts`: il capitolo 1 è `stormo`, `spazio`, `piu-grande`, `cubi`, `bersaglio`; debutti `spazio` L2, `cubi` L4, `aree` L6, `specchio` L7, `tratto` L9, `quadrato` L12, `divisori` L16, `bilancia` L18, `sudoku` L22. Le stelle restano salvate per `L<n>`: chi aveva già giocato le ritrova sul numero del livello, non sul gioco. Ogni gioco dichiara `roundPerPartita` (arcade 5-8 quesiti, rompicapo 2-4); al debutto 5 quesiti arcade e 2-3 rompicapo. Semplificate le meccaniche di bilancia, divisori, stima, regola, aree e quadrato. Combo: medaglia a 4 / 6 / 8, missioni a 4 e 6 (le partite sono più corte). Profilo v6 e chiavi delle modalità invariati; Modalità non toccate. Non eseguiti: gli script Playwright `scripts/controlla-*.mjs` (in `controlla-continuita.mjs` mancano i robot per L2 e L4 e quello di L40 va riscritto). Grafica, storia e gatto: solo proposta a parte, fuori da `src/`.

**12 dicembre 2026 · La luna spezzata.** La home è il Viaggio. Le due uscite immediate sono Giochi e Modalità. In `src/viaggio` vivono gli otto paesaggi, le cinque trasformazioni di ciascuno e le costellazioni. La vittoria è già il paesaggio trasformato. `FineLuogo` permette di proseguire subito o tornare alla mappa. Il primo equilibrio di Sul filo salva l’ordine dei pesi in `matemagica-accordo-v1`. Senza questa chiave il ponte suona 3 + 4. Il finale riprende le sette luci. Mantenere il profilo v6 e le chiavi delle modalità (la sequenza dei livelli è cambiata il 24/12 su richiesta di Jack). Controlli su telefono simulato in `scripts/controlla-continuita.mjs`, `scripts/controlla-viaggio.mjs` e `scripts/controlla-offline.mjs`. Osservare su dispositivi fisici se le persone suonano la luna e ritrovano il proprio posto dopo una partita libera. Le voci successive descrivono le versioni storiche.

**12 dicembre 2026 · Doppio centro.** Il primo schermo è la partita del giorno. Il catalogo in `src/giro/doppio.ts` garantisce almeno due idee diverse per ogni tavola. Una seconda persona può provare gli stessi numeri a conto coperto. Gioco libero con sei fasce e ripresa, bilancia accessibile dal tavolo. Ultime sette date e classici nel menu. I giochi storici si caricano a richiesta. Conservare il profilo v6, la sosta della bilancia e il libro di mosse del Notturno. L’ordine delle tavole è parte del salvataggio. Verifiche e decisioni in [docs/studio](docs/studio/README.md). Prima di cambiare di nuovo l’apertura osservare se dopo il primo centro viene voglia di cercare il secondo. Le voci successive descrivono le versioni storiche.

**12 dicembre 2026 · Due confronti e un bersaglio.** Gioca apre un giro breve senza timer. Ogni giro comprende un maggiore e un minore in ordine variabile. I risultati corretti entrano nel bersaglio anche dopo un errore. Ogni espressione valida conta, la seconda strada è facoltativa e non assegna XP doppi. I giri usano il generatore dei confronti e il risolutore di Due strade. La difficoltà va da 0 a 5 e può aggiungere una quarta tessera. Si salvano i giri finiti e la difficoltà nel profilo v6, separati da record e livelli classici. La prova diretta è `/gioca?gioco=giro`. Gli originali sono liberi in Giochi. Il concerto rimane nella barra inferiore. Verifiche in `scripts/verifica-giro.ts`.

**12 dicembre 2026 · Il gatto e i numeri.** Le quattro prove del concerto chiedono di ragionare sull’ordine delle operazioni, sui vertici dispari, sulle somme di coppie e sui giri dei pianeti. Il gatto mostra la consegna e reagisce alle mosse. Il punto interrogativo apre un esempio animato separato dall’indizio. I copioni sono in `src/concerto/Guida.tsx`, le pose in `src/citta/Attori.tsx`. Per provare la prima cometa con un profilo già avviato usa `/gioca?gioco=cometa`. Il percorso e le note salvate restano accessibili.

**12 dicembre 2026 · Il concerto della luna.** Nella versione precedente Gioca e Continua aprivano il concerto. La mappa permette di scegliere una delle quattro prove su ogni isola visitata. Tre prove diverse per isola sbloccano la successiva, poi la musica nasce dalle mosse salvate in `matemagica-concerto-v1`. I bis variano senza azzerare il viaggio classico, rimasto in Viaggio. Per verificare la generazione e gli sblocchi usa `node scripts/verifica-concerto.ts`. I disegni di `public/concerto` sono studi originali del progetto.

**12 dicembre 2026 · La città dei pendoli.** La versione corrente si apre sul titolo illustrato. Toccare il gatto cambia la luce del giorno. Il primo gioco è Sul filo, poi Coppie di stelle e Chi è più grande. Il quarto livello comprende tre fusioni di pianeti nel Numero bersaglio. La prima tappa si conclude al livello 5 con la carta illustrata di Gauss. In `src/citta/` ci sono la scena, i personaggi animati, la mappa, il gioco e gli stili. Gli atlanti di `public/citta/` si leggono per righe da sinistra a destra. Le scene precedenti sono accessibili con `?paese` e `?isole` per confronti. Gli indizi e le combinazioni di pesi si controllano con `node scripts/verifica-stormo.ts`. Continuare a sviluppare il gioco e le animazioni dei singoli livelli.

**Versione precedente del 12 dicembre.** Il primo gesto apre la porta componendo 10. Il viaggio ha un finale a L40 e un bis facoltativo nelle costellazioni. [Due strade](src/due/DueStrade.tsx) si apre dalla mappa o con `?due=22`. Le due persone si passano lo stesso telefono. La sfida del giorno ha una sequenza comune e solo il primo risultato conta. Le vecchie rotte di prova funzionano in sviluppo. Per Android vedi [compilazione e firma](android/README.md). Prima di cambiare l'esperienza, rileggi le [prove di prodotto](docs/ricerca/partita-12-dicembre.md) e aggiorna i test in `scripts/`.

**Storia del progetto (notte del 23/11/2026, PR #12-#18).** Jack: «rendi questa la versione ultima definitiva
su github». `main` e il sito live sono il paese (sentiero da sinistra a destra col gatto che cammina), l'intro senza
camminata (porta che si spalanca), la fine partita col gatto (1★ v15, 2★/3★ v3d non approvate), 8 giochi rifatti coi
gesti (`fluido`), 3 giochi nuovi in bozza per papà (`divisori`, `aree`, `sudoku`: dal 24/12 debuttano a L16, L6 e L22; domande in
`docs/papa/03-per-papa.md`) e il giro di juice (`src/audio/sfx.ts`, `src/anim/conta.ts`). Il `main` vecchio (isole) è
nel tag `main-isole`. Rotte di prova: `?dev`, `?papa`, `?prova=gioco&id=<GameId>&b=<bravura>`,
`?prova=fineluogo&stelle=N&luogo=n`, `?prova=risultato&stelle=N`, `?cammino=L<n>`. Da fare dopo la prova con papà:
2★/3★ in Fenaki, medaglioni dipinti dei giochi nuovi (oggi ÷ ▱ #), suoni veri, camminata verso la porta solo in
After Effects. Tutto ciò che sta sotto in questa sezione è storia fino al 18/10.

**Ripartiti da zero il 7 ottobre 2026**, dopo l'intervista a Jack e papà. Il lavoro
precedente (M0/M1, gioco dei segni) è stato accantonato: resta solo nella storia di git.

- Live: **https://matemagica-teal.vercel.app** (production = `main`)
- Repo: **https://github.com/worldwidejack/matemagica**
- Ogni branch/PR ha il suo **preview deploy** Vercel: è il link da aprire dal telefono prima del merge.

**B1-B7 fatti (7 ottobre 2026), B8 a metà.** Tutti e 7 i giochi, sentiero misto di 40
livelli in 8 tappe, Palestra, collezione di 8 storie, spiegazione al debutto di ogni gioco,
XP/livello giocatore/streak, PWA installabile e offline. Mancano solo identità visiva e nome
definitivo (B8: gusto di Jack e papà).

**Prossimo: il giro con papà.** Il documento è `docs/papa/01-per-papa.md` (+ PDF da stampare).
Le sue risposte entrano in: `src/content/spiegazioni.ts`, `storie.ts`, `sequenze.ts`,
`sentiero.ts` (ordine), e nei generatori se trova trucchi nuovi. Tutti i contenuti con
`autore: 'bozza'` sono di Claude e aspettano lui.

**PR #3, #4, #5 (ora tutte su `main` dentro la #6):** #3 grafica «ora blu» (stile scelto da Jack l'8/10 dopo 20
proposte: ligne claire + paesino mediterraneo al tramonto, riferimento in
`docs/grafica/RIFERIMENTO-…` su quel branch), #4 notte dell'8/10 (profilo, medaglie, sfida del
giorno, Quadrato magico…), **#5 animazioni a scatti** (15/10, questo branch). Su `main` i colori
Tailwind sui `<button>` vengono ignorati (`button { color: inherit }` fuori da `@layer`): in #3
è già sistemato con `@layer base`.

**Identità e animazioni (15 ottobre 2026).** Jack vuole che l'app sia unica per le animazioni:
al tocco forme che si animano fotogramma per fotogramma, cartoon, amichevoli, UI cozy. Fatto il
motore (sotto). Giro 1 (4 direzioni dentro «ora blu»: maiolica, forme anni '50, rubber hose, filo
di luce; 4 mascotte: gatto, gatto mago, polpo, geco) **bocciato**: «il mare non c'entra con la
magia; mi piace lo stile alla Kiki's Delivery Service, ma è troppo normale; la scalinata dovrebbe
portare a qualcosa sopra le nuvole, così all'inizio non lo vedi». Giro 2 (`foglio-scelta-2-nuvole.jpg`):
stesso stile Ghibli, si parte da una valle di montagna, la scala sale e sparisce nelle nuvole, la
cima si scopre solo al livello 40 (le nuvole si aprono a ogni tappa; dopo la cima la scala
continua tra le stelle). Bocciato anche questo: «non mi piacciono le scalinate». **Cambio di metodo** (proposto da Jack):
prima una ricerca di reference, poi i disegni. Tavola di 22 reference numerate (mondi magici: Matemagica
1959, Monument Valley, La città incantata, Howl, Laputa, Sky, Ori, Botanicula, Gorogoa, Kiki; cartoni a
scatti: Cuphead, Chuchel, Lost in Play, Missi; mascotte: Calcifer, i nerini, i Nooms, Finch; app:
Duolingo, Royal Match, Brilliant, Prodigy). Non è nel repo (è pubblico e le immagini hanno copyright):
sta nelle note di sessione, `matemagica-reference/`. **Aspetta i numeri di Jack**: la direzione nuova
si costruisce da quelli, non da un altro giro di mockup. Tutto in `docs/grafica/giro-15-10/`, chat ChatGPT
nelle note di sessione. Poi: le 8 scene del sentiero nel mondo scelto, identità applicata
(colori, font, bottoni), 8 animazioni (tocco, giusto, sbagliato, combo, livello finito, stella,
streak, sblocco), suoni, mascotte col metodo del Bro (neutra → 8-10 espressioni, blink e
intermedi da codice) che reagisce alle risposte. Obiettivo: online entro mer 21 ottobre.

**Stile e struttura (16 ottobre 2026).** Dalla tavola Jack ha scelto i numeri; giro 3 di 7 stili × 3 pezzi
(`docs/grafica/giro-16-10/foglio-esplorazione.jpg`): vince **S5**, modernismo grafico anni '50 alla Matemagica
1959 (`originali/mm-s5a.png`, `mm-s5b.png`, `mm-s5c2.png`), gatto nero. Il problema era la scala (ogni livello
disegnato come un'isola): struttura **«Sassi e isole»**, scelta da Jack: livello = sasso piccolo sul sentierino,
tappa = isola con 5 sassi e il monumento della sua storia in cima, l'isola dopo è una sagoma dietro un velo di
nuvole che si dirada a ogni livello e si apre al 5°; dopo l'8ª isola le costellazioni di PR #4. Mockup in
`docs/grafica/giro-16-10/struttura/` (`foglio-struttura.jpg`). **Aspetta il sì di Jack**, poi: branch nuovo da
`main` con #4 + #5, `src/content/isole.ts`, `Sentiero.tsx` riscritto (Isola, Sasso, Velo, Etichetta, gatto con
`<Scatto>`), isole 1-4 dipinte per il 21, le altre come costellazioni finché papà non conferma le storie.

**Sassi e isole fatto (17-18 ottobre 2026): PR #6** (`claude/sassi-e-isole`, unisce e sostituisce #3, #4, #5).
Isole 1-4 dipinte, bimbo mago e gatto nero che saltano di sasso in sasso, velo che si dirada, scoperta con le
nuvole che si squarciano, risposte di papà nei giochi (`docs/papa/01-risposte.md`, ritorno in `02-per-papa.md`).
Verde, provato a 375×812. Per rivedere le scene in sviluppo: `?scoperta=L10` (scoperta) o `?scoperta=L7` (salto)
con un profilo che ha le stelle fino a quel livello. **Su `main` dal 19 ottobre** (link pubblico aggiornato per il
pranzo con papà), insieme alla PR #7: nessun quesito torna due volte nella stessa partita (nel motore) e il link
`…/?papa` apre tutti i giochi in Palestra (`src/ui/tuttoAperto.ts`), così chi prova il gioco non deve fare 16 livelli.

**Identità animata (18 ottobre 2026).** Jack vuole che il lato creativo sia l'USP, come per Duolingo: il gatto
nero reagisce agli eventi del motore (giusto, sbagliato, combo, fine partita 1/2/3 stelle, sblocchi, streak) e
fa da regia (cambi d'inquadratura e di schermata). Si copia la grammatica di Duolingo (tempi, anticipo, camera,
suono), mai i disegni.

**Prima di disegnare o animare qualsiasi cosa, leggi `docs/grafica/duolingo/LIBRETTO.md`** (18/10): Duolingo
smontato fotogramma per fotogramma. Dentro: 21 momenti con i tempi a 24 fps, le regole che si ripetono, la lista
«da non copiare», la tabella evento del motore → momento Duolingo → idea per il gatto, lo storyboard della fine
partita 1/2/3★ e il dizionario delle pose. Apri la sezione che ti serve, non tutto. Provini e video sono materiale
di Duolingo e restano solo sul Mac in `~/Desktop/JACK/_GITHUB/matemagica/_handoff/duolingo/` (mai nel repo, che è
pubblico). Il gatto oggi si anima a disegni veri in sequenza, rifiniti in Fenaki (skill `animare-disegnato`):
rig a pezzi in After Effects bocciato il 19/10.

---

## Visione

**Il Duolingo / Candy Crush della matematica.** Super gamificato, giocoso, da telefono.
- **Per tutti**: nessun target. Il gioco capisce il tuo livello e si adatta.
- **Infinito**: sentieri di livelli e giochi che possono andare avanti all'infinito, su
  qualsiasi argomento.
- **Il perché di papà**: in un'epoca con l'AI ovunque, un modo divertente per aprire e
  allenare la mente. Non prepara esami: stimola.

## Ruoli

- **Jack + Claude** costruiscono l'app.
- **Papà** (matematico in pensione) è il riferimento per la matematica e il percorso
  didattico. Lavora con carta e penna.
- **Come si lavora con papà**: niente moduli o template. Claude scrive domande aperte o una
  direzione su cui ragionare (`docs/papa/NN-*.md`, PDF con `python3 scripts/pdf-papa.py <file>`);
  Jack gliele passa; papà risponde come vuole (foto di fogli, voce, testo); Jack porta la
  risposta e Claude la trasforma in contenuti.

## La regola di papà (vale per ogni gioco)

> **Un gioco non deve svuotarsi con un solo trucco.** Deve far pensare anche dopo che hai
> capito il trucco.

Il gioco dei segni è stato buttato per questo (bastava contare i meno). Ogni generatore
smonta i trucchi ovvi e `npm run verifica` li misura su decine di migliaia di quesiti per gioco:

| Gioco | Trucco smontato | Misura |
|---|---|---|
| Chi è più grande? | "vince il numero più grosso"; numeri in comune; "vince il quadrato" (4 × 4 contro 9 + 6); "vince il dividendo più grande" | sbaglia nel 48% da d2; 0 numeri in comune; 47%; 51% |
| Coppie magiche (nascosta dal 24/12) | "l'ultima coppia è obbligata"; primi: "sommo e basta" / "scarto i non primi"; differenza: "guardo solo le unità" | esche nel ~99,6% delle griglie (d≥2); sbagliano nel 100% / 98%; coppia falsa nel 100% |
| Catena | "guardo solo l'ultima operazione" (cerco due risposte legate da lei) | indovina 26% (a caso 25%): le risposte sono due coppie, la giusta è "prima" o "dopo" 50/50 |
| Stima lampo | "la giusta è quella in mezzo"; "guardo l'ultima cifra"; "guardo le distanze fra le opzioni" | 34/32/34%; opzioni arrotondate; 34% (a caso 33%) |
| Il Numero bersaglio | "sommo tutto"; un'operazione sola | 0% da d≥2; risolutore esaustivo |
| La Bilancia | "la leggo da una bilancia sola"; da d 7 "i pesi sono tutti positivi" | soluzione unica e incrocio obbligato (forza bruta, anche sui negativi); negativi 15-23%, la chiesta è la negativa nel 34% |
| Trova la regola | "aggiungo l'ultimo salto"; "mi ricordo la risposta" (sequenze scritte) | 100% / 42% / 0% / 0% / 0% per fascia; ogni sequenza scritta ≤ 19% dei quesiti (prima fino a metà) |
| I due divisori | «provo 2, 3, 5 / guardo l'ultima cifra»; «colpisco sempre il 7» o «spazzo 7, 11, 13 in fila» | 2·3·5 bastano 99% (d0) → 24% (d5) → 0% da d6; ultima cifra 0% da d6; miglior tacca fissa 29% a d8-10; chi spazza in fila sbaglia 1,66 / 1,84 / 1,99 colpi a quesito (d8/9/10) |
| Quanto è grande? | "conto i quadretti interi/toccati"; "metà del rettangolo" | interi e toccati giusti 0% da d≥2; metà del rettangolo 12% a d4, 3% a d10; area verificata in 4 modi |
| Mini sudoku | "guardo solo righe e colonne"; "riempio i candidati soli" | da d3 0% risolvibili senza riquadri; soli candidati: 0% a d5 e da d7; soluzione unica a forza bruta |
| Chi copre di più? | «vince la più alta / la più larga / il riquadro / il contorno più grande» | dalla fascia 2-4 nessuna regola d'ingombro supera il 56% (a caso 50%); a d0-1 il riquadro basta (è il debutto) |
| Quanti cubi? | «conto quelli che vedo»; «tabella degli scarti» | i visibili bastano nel 64% a d0-1, poi 33% (a caso 33%); scarti fissi 32-35% |
| Lo specchio | «ricopio la figura»; «ribalto sempre destra-sinistra» | copia 0%; su diagonale e centro (85% dei quesiti a d5-7, tutti da d8) lo specchio dritto dà 0% |
| Un solo tratto | «parto a caso»; «parto dal punto dispari e poi vado a caso»; «evito solo i vicoli ciechi» | a caso 43 / 16 / 9 / 5% per fascia; dal punto dispari 84 / 56 / 41 / 29%; senza vicoli ciechi 50 / 20 / 11 / 6%; in ogni figura si può sbagliare |

Le famiglie nuove dalle risposte di papà (16/10) restano minoritarie: in Chi è più grande? mista
23%, divisione 11% (da d 4), quadrato 6% (da d 2); in Coppie differenza 15%, multiplo 9%, primi
10%; in Stima resto, distanze e temperature ~10% l'una.

## Principi

1. **Ogni sessione finisce online.** Il tempo arriva a raffiche ("quando capita"): mai lasciare
   `main` rotto, blocchi piccoli che si chiudono.
2. **Juice prima di contenuto.** Feedback, suoni, ritmo. Un gioco eccellente batte tre mediocri.
3. **Segnaposto fino a B8.** Forme, colori pieni, emoji. Se non diverte nudo, la grafica non lo salva.
4. **Formato cartuccia** (sotto). Un gioco nuovo costa "un generatore + una vista".
5. **Il successo è "ci piace giocarci"**: Jack e papà lo aprono da soli, non per testarlo.
6. **Idee nuove → `BACKLOG.md`.** Non nell'MVP.

---

## Il formato "cartuccia"

Il **motore** (`src/engine/`) possiede timer, vite, combo, punteggio, suoni, stelle e livello
adattivo, per tutti i giochi. Ogni gioco (`src/games/<id>/`) fornisce solo il contratto in
`src/engine/cartuccia.ts`. Due motori:

- **Arcade** (`ArcadeShell`): `generate`, `View`, `check`, `timeFor`, opzionali `revealFor`
  (fase di rivelazione, Catena) e `roundPerPartita`. La vista può chiamare `onHit` / `onMiss`
  per risposte parziali (le coppie di una griglia).
- **Rompicapo** (`PuzzleShell`): niente timer né vite; `generate`, `View` (chiama `onTry`),
  `check`, `aiuti` (progressivi, costano punti), `soluzione` (il momento "aha").

**Regola pratica:** se stai per scrivere un timer o un contatore di vite in `src/games/*`,
stai sbagliando file.

### Livello adattivo e stelle (`src/engine/regole.ts`)
- Difficoltà continua 0-10. Ogni gioco ha una **bravura** salvata nel profilo.
- Arcade: la partita parte 1 sotto la bravura; giusta → sale (di più se rapida), sbagliata →
  scende di colpo. Errore ogni ~8 quesiti. I passi si allungano per le partite corte
  (`scala = 20 / quesiti`: Catena ha 5 quesiti, Chi è più grande? e Stima 8).
- Rompicapo: risolto pulito → +0,8; con aiuti o sbagli → +0,3; saltato → −1,2.
- A fine partita la bravura va verso la difficoltà più alta raggiunta (−0,5). Nel sentiero
  ogni livello ha una **fascia** (`limiti`): se tocchi il tetto, la bravura non scende.
- **Le stelle non dipendono dal punteggio.** Arcade: ★ metà giuste · ★★ completa · ★★★
  completa con ≤1 errore. Rompicapo: ★ metà risolti · ★★ tutti · ★★★ tutti, senza aiuti, ≤1
  sbaglio.
- Tarato con `npm run simula`: bravura giusta in ~5 partite; stelle ~37% una, ~43% due, ~15% tre.

### Sentiero, sblocchi, collezione
- `src/content/sentiero.ts`: l'ordine dei 40 livelli (lo decide papà). La fascia di un livello
  si calcola dalla k-esima apparizione di quel gioco (parte facile, sale); si può forzare.
- Un livello si apre quando il precedente ha ≥1 stella. I giochi dell'uscita
  Giochi sono tutti aperti, nell'ordine di `ORDINE_GIOCHI` (`src/games/registro.tsx`): geometria in testa.
- Ogni 5 livelli una storia: si sblocca la prima volta che quel livello prende una stella e
  diventa una carta della collezione.

### Animazioni a scatti (`src/anim/`)
- Ogni animazione è un **foglio di fotogrammi WebP** in griglia, suonato a **12 disegni al
  secondo** senza passaggi morbidi (lo scatto del cartone). I fotogrammi vengono da After Effects
  (sequenza PNG con alfa, solo se la corsia Adobe è libera: Gary ha la precedenza) o da ChatGPT
  (griglia su fondo magenta). Un'animazione nuova = un comando:
  `/opt/homebrew/bin/python3.14 scripts/fogli.py <cartella|griglia.png> --nome giusto [--griglia 4x2]`
  → `src/anim/fogli/<nome>.webp` + `.json` e `src/anim/manifest.ts` rigenerato (non si tocca a mano).
  Con `--anteprima` scrive un foglio di controllo su magenta/notte/crema; `--tremolio 3` fa
  tremare un disegno fermo.
- Nell'app: `<Scatto nome larghezza giro onFine />` dove serve; `scoppia(nome, x, y)` da qualsiasi
  file per un'animazione sopra a tutto; `<StratoScoppi tocco="tocco" />` montato una volta fa
  partire il tocco su ogni bottone; `<FiltriTremolio />` + classe `tremolio` per i contorni che
  vibrano (sullo strato del contorno, non sul testo). `precaricaFogli()` all'avvio.
- Prova: **`/prova.html`** (pagina a parte, il gioco non la vede). Verifica: `npm run guarda` (vedi
  Comandi) dà i ms fra un disegno e l'altro e una foto per disegno; il pannello browser nascosto e le
  schede di Chrome in background fermano `requestAnimationFrame`, lì le animazioni non si misurano.
  Misurato: ~83-86 ms a disegno, tremolio forte 60 fps. Budget: ~40 KB ad animazione.

---

## Struttura

```
/src
  App.tsx        → navigazione a pila legata alla cronologia (tasto indietro del telefono)
  /engine        → cartuccia.ts (contratti), regole.ts (punti, stelle, adattivo), caso.ts (rng),
                   partita.ts (tipi comuni), ArcadeShell, PuzzleShell, Pronto, Risultato
  /games
    registro.tsx → i 7 giochi (titolo, icona, motore)
    /_comune     → Tastierino
    /<id>/logica.ts → generatore puro e simulabile;  /<id>/index.tsx → vista + cartuccia
  /content       → sentiero.ts, spiegazioni.ts, storie.ts, sequenze.ts — QUI SCRIVE PAPÀ
  /profilo       → store.ts (zustand + localStorage, v2 con migrazione), progressione.ts
  /ui            → Sentiero, Palestra, Collezione, Schede (spiegazione, storia), Intestazione
  /audio         → sfx.ts (suoni sintetizzati con Web Audio, zero file)
  /anim          → Scatto, scoppi, Tremolio, orologio (un rAF per tutti), precarica,
                   manifest.ts (GENERATO) e fogli/ (WebP + json, da scripts/fogli.py)
  /prova         → la pagina di prova delle animazioni (prova.html)
/public          → manifest, icone PWA, sw.js (offline)
/scripts         → simula.ts, verifica.ts, icone.py, pdf-papa.py, fogli.py
/docs/papa       → documenti per papà e le sue risposte
/docs/grafica    → giro-15-10: fogli di scelta (giro 1 bocciato, giro 2 sopra le nuvole), originali
```

I moduli puri (`engine/regole.ts`, `engine/caso.ts`, `games/*/logica.ts`, `content/*`) usano
import relativi con estensione `.ts`: così li legge anche Node per `simula` e `verifica`.
Il resto usa l'alias `@/`.

## Convenzioni

- **TypeScript strict** + `noUncheckedIndexedAccess`. Niente `any`.
- **Tailwind** per il layout; effetti in `src/index.css`. Colori **solo dai token** `@theme`
  (notte, oro, turchese, magenta, pericolo), mai hex sparsi.
- **Mobile-first.** I rompicapo più difficili devono stare in 375×812 senza scorrere.
  Ogni PR si prova dal telefono sul preview deploy prima del merge.
- **Contenuti in italiano.**
- **Dipendenze**: react, zustand (profilo), tailwind. Niente di nuovo senza un motivo scritto
  in "Deviazioni". Router e libreria audio tolti: navigazione a stato e Web Audio bastano.
- Lint: `only-export-components` spenta (ogni file di gioco esporta cartuccia + vista).

Comandi: `npm run dev` · `npm run build` · `npm run lint` · `npm run simula` · `npm run verifica`
· `python3 scripts/pdf-papa.py docs/papa/<file>.md` · `python3 scripts/icone.py`
· `python3.14 scripts/fogli.py <sorgente> --nome <animazione>` (Pillow e numpy: il python3 di sistema non li ha)
· `npm run guarda -- <url di prova.html> <cartella>`: Chrome headless, tempi veri e una foto per disegno di ogni animazione

## Flusso

- Branch + PR anche da soli; ogni PR ha il suo preview deploy.
- Fine sessione: build, lint e `verifica` verdi, prova da telefono, merge, aggiorna Stato qui e
  in `_STATO.md`.

---

## Blocchi dell'MVP

| # | Cosa | Stato |
|---|---|---|
| B1 | Progetto nuovo, motore arcade, profilo, SFX + mute, **Chi è più grande?** | ✅ |
| B2 | Sentiero misto + Palestra + spiegazione/storia + **Coppie magiche** | ✅ |
| B3 | Motore rompicapo + **Il Numero bersaglio** | ✅ |
| B4 | **La Bilancia** | ✅ |
| B5 | **Catena** + **Stima lampo** | ✅ |
| B6 | **Trova la regola** (sequenze di papà) | ✅ (bozze, aspetta papà) |
| B7 | Sentiero completo (40 livelli), collezione, XP/streak | ✅ (ordine e storie da rivedere con papà) |
| B8 | Identità visiva, nome, PWA, caricamento <3 s | ½: PWA + offline + 82 KB gzip fatti; identità e nome da fare |

**Non-goal dell'MVP:** account e login, backend, classifiche, test d'ingresso (rivalutare se
l'inizio annoia), monete/valuta, app nativa, i18n, impostazioni oltre al mute.

---

## Deviazioni dal piano

- *(2026-12-12, Doppio centro)* Il giocatore deve poter pensare al primo conto appena entra. Sono state rimosse la copertina obbligatoria e la progressione forzata della Sala. Il Viaggio conserva il percorso. Per gli stessi contorni delle cifre e della firma anche senza rete sono stati aggiunti Fraunces e Yesteryear tramite Fontsource. La scena è SVG con animazione CSS e Web Animations. La build distribuisce solo le viste di gioco. Le vecchie mappe e gli studi restano disponibili in sviluppo.

Se una scelta si rivela sbagliata sul campo, cambiarla è legittimo: annotala qui col perché.

- *(2026-10-07, B1)* Le 3 stelle con "zero errori" erano quasi impossibili (~5% in
  simulazione): portate a "al massimo 1 errore" (~15%).
- *(2026-10-07, B1)* La bravura si aggiorna sulla difficoltà **più alta** raggiunta, non sulla
  media: con la media un giocatore forte impiegava ~15 partite di roba facile.
- *(2026-10-07, B2)* Dopo una partita perfetta in un livello facile la bravura scendeva (la
  fascia tagliava la difficoltà): se tocchi il tetto della fascia, la bravura non scende.
- *(2026-10-07, B2)* Coppie con 5 griglie si adattava 4 volte più piano: passi adattivi scalati
  sul numero di quesiti per partita.
- *(2026-10-07, B5)* Catena e Stima a scelta multipla (4 e 3 opzioni) invece che col
  tastierino: sul telefono, a tempo, il tastierino rallenta più del calcolo.
- *(2026-10-07, B8)* Service worker scritto a mano (40 righe) invece di un plugin PWA: zero
  dipendenze nuove.
- *(2026-10-15, animazioni)* Animazioni come fogli di fotogrammi WebP suonati cambiando
  `background-position`, niente Lottie o librerie: zero dipendenze, e i fotogrammi possono
  arrivare sia da After Effects sia dai disegni di ChatGPT.
- *(2026-10-15, animazioni)* Build a due pagine (`index.html` + `prova.html`) per provare le
  animazioni dal telefono senza toccare il gioco. `sw.js` ora mette ogni pagina nella sua casella
  di cache: prima ogni navigazione veniva salvata come `/`.
- *(2026-10-17, risposte di papà)* **Catena**: l'esca "risultato prima dell'ultimo passo, sempre"
  era essa stessa un trucco (cerco due risposte legate dall'ultima operazione: 85-97%). Ora le 4
  risposte sono due coppie legate dall'ultima operazione e la giusta è il "prima" o il "dopo" a
  caso (26%). Si tengono solo le catene dove vanno bene tutti e due i modi e l'altra coppia sopra e
  sotto, se no il ÷ e i numeri piccoli tradivano la giusta.
- *(2026-10-17)* **Stima**: esche spaziate a caso e in rapporto, mescolate con Fisher-Yates. Prima
  "guardo le distanze fra le opzioni" indovinava nel 61-67% e la giusta stava sul terzo bottone
  solo nel 25%. Nelle conversioni la formula è sempre scritta: allena la stima, non la memoria.
- *(2026-10-17)* **Trova la regola**: ogni sequenza scritta esce al massimo nel 12% dei quesiti
  (prima quota fissa del 50%: da d 9 "guarda e racconta" era metà dei quesiti, e la risposta si
  impara a memoria). Prezzo: a d 3 ci sono meno scritte e il trucco in fascia 1 sale dal 35% al 42%;
  quelle di papà a d 8 scendono dal 26% al 12%.
- *(2026-10-17)* **Bilancia**: da d 7 l'avviso "una forma può pesare meno di zero" c'è sempre,
  anche quando non succede (~80% delle volte): mostrarlo solo coi negativi sarebbe un indizio. Il
  tasto ± sta nella vista della Bilancia (il Tastierino comune non ha il meno). Con tre bilance la
  vista è più compatta: prima a d 8-10 sforava 375×812 nel 2-29% dei rompicapo.
- *(2026-10-17)* **Chi è più grande?**: un numero in comune non passa mai (prima, dopo 450
  tentativi, sì); le divisioni hanno 1,5 s in più. Il classico n² contro (n−1)(n+1) ora perde metà
  delle volte (con "+ c"): prima vinceva sempre il quadrato, ed era un trucco.
- *(2026-10-17)* **Coppie**: `verifica` prova tutti gli ordini di gioco con `formano`, perché in
  differenza e multiplo un numero ha più compagni (il vecchio controllo "compagno unico" non vale
  più). `verifica` misura il tempo solo della generazione, non dei suoi controlli.
