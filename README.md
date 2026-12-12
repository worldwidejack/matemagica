# Matemagica

**[Gioca a Matemagica](https://matemagica-teal.vercel.app/)**

Un gatto nero, un filo pieno di uccellini e una città in bilico. Giochi brevi di numeri, logica e intuito. Un progetto di Jack e suo papà.

- **Viaggio.** Raddrizza la banderuola, traccia costellazioni, scegli il peso più grande e fondi pianeti per illuminare la luna. Quaranta livelli, otto storie e un finale. Poi si prosegue tra le stelle.
- **Sala giochi.** Rigioca i tuoi preferiti o prova Due strade, con dodici enigmi per due persone sullo stesso telefono.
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

[Compilazione per Android](android/README.md) · [Ricerca sul gioco](docs/ricerca/partita-12-dicembre.md)
