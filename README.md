# Matemagica

Passa il telefono. Chi è con te riesce ad arrivare allo stesso numero facendo un giro diverso?

**[Apri la porta](https://matemagica-teal.vercel.app/)** · **[Gioca in due](https://matemagica-teal.vercel.app/?due=22)**

Un progetto di Jack e suo papà. Giochi brevi di numeri, logica e intuito, accompagnati da un gatto nero.

- **Viaggio.** Apri la porta componendo 10, fai sbocciare i fiori e accompagna il gatto per 40 livelli. Dopo il finale puoi esplorare le costellazioni.
- **Due strade.** Dodici enigmi per due persone su un solo telefono. Il primo conto resta nascosto fino al momento del confronto.
- **Sfida di oggi.** Tutti ricevono la stessa sequenza. Il primo punteggio si può condividere, le altre partite servono per allenarsi.
- **Palestra e carte.** Scegli un gioco o torna alle storie che hai scoperto.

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
