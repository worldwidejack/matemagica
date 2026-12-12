# Matemagica

**[Gioca a Matemagica](https://matemagica-teal.vercel.app/gioca)**

Un gatto nero, una luna spezzata e una torre dall’altra parte. Trova l’equilibrio sul filo e ascolta che suono fanno i tuoi numeri.

- **Viaggio.** Apri il gioco e riparti da dove eri arrivato. Ogni vittoria cambia il paesaggio. Tocca il titolo per rivedere le stelle e rigiocare una prova. Dopo otto capitoli di cinque livelli, il viaggio continua nelle costellazioni.
- **Giochi e Modalità.** Dalla mappa puoi aprire subito la Sala giochi o scegliere una partita speciale. Il tuo posto nel viaggio rimane lo stesso.
- **Doppio centro.** Il rompicapo di oggi, gli ultimi sette giorni e un invito con la data esatta. Puoi chiudere e riprendere a metà di un calcolo, cercare una seconda soluzione o passare il telefono a qualcuno tenendo il tuo conto coperto.
- **[Gioco libero](https://matemagica-teal.vercel.app/gioca?gioco=libero).** Da tre a quattro numeri, sei difficoltà e un aiuto che parte dall’ultimo passaggio.
- **[Due confronti e un bersaglio](https://matemagica-teal.vercel.app/gioca?gioco=giro).** Tocca il conto più grande o più piccolo sulla bilancia. Raccogli due numeri, poi usa le quattro operazioni per centrare il bersaglio. Puoi annullare, chiedere un indizio o cercare un’altra soluzione dopo la vittoria. A ogni giro la difficoltà si adatta a come hai giocato.
- **Il concerto della luna.** Scegli in che ordine fare i conti con la [cometa](https://matemagica-teal.vercel.app/gioca?gioco=cometa), parti dalle stelle con un numero dispari di fili, componi somme sull’arpa e sincronizza i pianeti. Tocca il gatto per un esempio animato. Tre prove a scelta per isola bastano per proseguire. Le mosse diventano musica nel finale. Rigiocando trovi nuove varianti.
- **Sala giochi.** Tutti i giochi sono disponibili da subito. Rigioca i tuoi preferiti o prova [In due](https://matemagica-teal.vercel.app/gioca?due=22), con dodici enigmi per due persone sullo stesso telefono.
- **Sfida classica nella Sala giochi.** Tutti ricevono la stessa sequenza. Il primo punteggio si può condividere, le altre partite servono per allenarsi.
- **Carte.** Alla fine di ogni tappa il gatto porta una storia illustrata nell’album.

I progressi restano sul dispositivo. Il sito si può aggiungere alla schermata Home e usare offline dopo aver scaricato le risorse al primo avvio. Il pacchetto Android contiene il gioco completo e ha un salvataggio separato.

## Sviluppo

Con Node.js 24 e npm dalla cartella del progetto

```sh
npm ci
npm run dev
npm run lint
npm run verifica
npm run simula
npm run build
npm run preview
```

Con l’anteprima attiva e Playwright disponibile nell’ambiente di test puoi controllare i percorsi mobili in un secondo terminale. Le prove usano contesti isolati e profili di esempio. Per ripetere il controllo su WebKit aggiungi `--webkit` ai primi due comandi. Il terzo richiede Chromium.

```sh
node scripts/controlla-continuita.mjs http://localhost:4173/gioca
node scripts/controlla-viaggio.mjs http://localhost:4173/gioca --piccolo
node scripts/controlla-offline.mjs http://localhost:4173/gioca
```

Il primo controllo prova il capitolo iniziale, il finale e i cinque collegamenti diretti. Accetta anche `--ridotto` per simulare la preferenza di movimento ridotto. Il secondo apre e richiude ogni livello del percorso principale e alcuni dei successivi, verificando posizione, dimensioni e conservazione dei progressi.

Per verificare il gioco offline usa la build di produzione in locale o su HTTPS. Il service worker si genera durante la build.

Per verificare un aggiornamento lascia aperta una scheda con la versione precedente. Apri `/gioca` nello stesso browser. Questa pagina usa lo stesso salvataggio di `/` e raggiunge il sito anche con le prime versioni della cache offline. Dopo l’installazione verifica anche `/`, poi riapri entrambi gli indirizzi senza rete. La partita nella prima scheda deve rimanere al suo posto.

[Compilazione per Android](android/README.md) · [Audit, ricerca e decisioni](docs/studio/README.md) · [Le prove precedenti](docs/ricerca/partita-12-dicembre.md)
