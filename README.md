# Matemagica

**[Gioca a Matemagica](https://matemagica-teal.vercel.app/gioca)**

Un gatto nero, un filo pieno di uccellini e una città in bilico. Giochi brevi di numeri, logica e intuito. Un progetto di Jack e suo papà.

- **[Due confronti e un bersaglio](https://matemagica-teal.vercel.app/gioca?gioco=giro).** Tocca il conto più grande o più piccolo sulla bilancia. Raccogli due numeri, poi usa le quattro operazioni per centrare il bersaglio. Puoi annullare, chiedere un indizio o cercare un’altra soluzione dopo la vittoria. A ogni giro la difficoltà si adatta a come hai giocato.
- **Il concerto della luna.** Scegli in che ordine fare i conti con la [cometa](https://matemagica-teal.vercel.app/gioca?gioco=cometa), parti dalle stelle con un numero dispari di fili, componi somme sull’arpa e sincronizza i pianeti. Tocca il gatto per un esempio animato. Tre prove a scelta per isola bastano per proseguire. Le mosse diventano musica nel finale. Rigiocando trovi nuove varianti.
- **Viaggio.** Raddrizza la banderuola, traccia costellazioni, scegli il peso più grande e fondi pianeti per illuminare la luna. Quaranta livelli, otto storie e un finale. Poi si prosegue tra le stelle.
- **Sala giochi.** Chi è più grande e Il Numero bersaglio sono subito disponibili anche separatamente. Rigioca i tuoi preferiti o prova Due strade, con dodici enigmi per due persone sullo stesso telefono.
- **Sfida di oggi.** Tutti ricevono la stessa sequenza. Il primo punteggio si può condividere, le altre partite servono per allenarsi.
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

Per verificare il gioco offline usa la build di produzione in locale o su HTTPS. Il service worker si genera durante la build.

Per verificare un aggiornamento lascia aperta una scheda con la versione precedente. Apri `/gioca` nello stesso browser. Questa pagina usa lo stesso salvataggio di `/` e raggiunge il sito anche con le prime versioni della cache offline. Dopo l’installazione verifica anche `/`, poi riapri entrambi gli indirizzi senza rete. La partita nella prima scheda deve rimanere al suo posto.

[Compilazione per Android](android/README.md) · [Ricerca sul gioco](docs/ricerca/partita-12-dicembre.md)
