# Matemagica

**[Gioca a Matemagica](https://matemagica-teal.vercel.app/gioca)**

Ogni giorno trovi un numero sulla luna. Puoi raggiungerlo in due modi usando tutte le tessere? Tocca un numero, un segno e un altro numero. Se fai centro, puoi cercare un’altra idea o passare il telefono a qualcuno senza mostrare il tuo conto.

- **[Doppio centro](https://matemagica-teal.vercel.app/gioca).** Il rompicapo di oggi, gli ultimi sette giorni e un invito con la data esatta. Puoi chiudere e riprendere a metà di un calcolo.
- **[Gioco libero](https://matemagica-teal.vercel.app/gioca?gioco=libero).** Da tre a quattro numeri, sei difficoltà e un aiuto che parte dall’ultimo passaggio.
- **[Due confronti e un bersaglio](https://matemagica-teal.vercel.app/gioca?gioco=giro).** Tocca il conto più grande o più piccolo sulla bilancia. Raccogli due numeri, poi usa le quattro operazioni per centrare il bersaglio. Puoi annullare, chiedere un indizio o cercare un’altra soluzione dopo la vittoria. A ogni giro la difficoltà si adatta a come hai giocato.
- **Il concerto della luna.** Scegli in che ordine fare i conti con la [cometa](https://matemagica-teal.vercel.app/gioca?gioco=cometa), parti dalle stelle con un numero dispari di fili, componi somme sull’arpa e sincronizza i pianeti. Tocca il gatto per un esempio animato. Tre prove a scelta per isola bastano per proseguire. Le mosse diventano musica nel finale. Rigiocando trovi nuove varianti.
- **Viaggio.** Raddrizza la banderuola, traccia costellazioni, scegli il peso più grande e fondi pianeti per illuminare la luna. Quaranta livelli, otto storie e un finale. Poi si prosegue tra le stelle.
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

Per verificare il gioco offline usa la build di produzione in locale o su HTTPS. Il service worker si genera durante la build.

Per verificare un aggiornamento lascia aperta una scheda con la versione precedente. Apri `/gioca` nello stesso browser. Questa pagina usa lo stesso salvataggio di `/` e raggiunge il sito anche con le prime versioni della cache offline. Dopo l’installazione verifica anche `/`, poi riapri entrambi gli indirizzi senza rete. La partita nella prima scheda deve rimanere al suo posto.

[Compilazione per Android](android/README.md) · [Audit, ricerca e decisioni](docs/studio/README.md) · [Le prove precedenti](docs/ricerca/partita-12-dicembre.md)
