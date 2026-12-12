# Matemagica per Android

L’APK di prova contiene il gioco, i disegni e i font per consentire il primo avvio in modalità aereo con la WebView di sistema aggiornata. I progressi restano sul dispositivo, separati dal browser. Il pacchetto è `it.matemagica.gioco`, Android 8 o successivo, API di destinazione 36.

## Compilazione dalla radice del progetto

```sh
npm run build
python3 android/build.py both
```

Il secondo comando legge la cartella `dist/` senza modificarla. Si può scegliere `apk` o `aab` per ottenere un solo formato. Il programma controlla l’integrità di ogni risorsa, la firma e l’allineamento dell’APK e la struttura dell’app bundle.

| File in `_lavoro/android/` | Utilizzo |
|---|---|
| `Matemagica-prova.apk` | Installazione locale con firma di prova. |
| `Matemagica-unsigned.aab` | Pacchetto di Google Play da firmare prima dell’invio. |
| `test.p12` | Chiave temporanea delle prove. Conservare solo in locale. Esclusa da Git. |

**Passaggio a Play.** L’APK di prova usa il pacchetto separato `it.matemagica.gioco.prova`. Può rimanere installato accanto alla futura app Play, con progressi indipendenti. La chiave temporanea serve per aggiornare la stessa prova. Evitare di cancellarne i dati se si vogliono conservare i progressi.

## Strumenti

Python 3 standard, JDK 17 (`JAVA_HOME`), [Android SDK](https://developer.android.com/tools/sdkmanager) con `platforms;android-36` e `build-tools;36.0.0` (`ANDROID_HOME`). Sul Mac del progetto i percorsi predefiniti sono il JDK di Homebrew sotto `/opt/homebrew/opt/openjdk@17` e `_lavoro/sdk/`.

Per il formato AAB serve anche [bundletool 1.18.3 di Google](https://github.com/google/bundletool/releases/tag/1.18.3). Se manca, eseguire una volta i comandi seguenti. Lo script controlla l’impronta SHA-256 prima di usarlo.

```sh
mkdir -p _lavoro/android-tools
curl --fail --location --proto '=https' \
  --output _lavoro/android-tools/bundletool-all-1.18.3.jar \
  https://github.com/google/bundletool/releases/download/1.18.3/bundletool-all-1.18.3.jar
```

## Firma futura

Per Play tenere il file della chiave di caricamento fuori dal repository. Fornire le variabili d’ambiente `MM_STORE` (percorso), `MM_ALIAS`, `MM_STORE_PASS` e `MM_KEY_PASS` tramite un gestore di segreti. Usare `python3 android/build.py aab --release` per generare `Matemagica-release.aab`. Ogni aggiornamento richiede un `versionCode` maggiore in `AndroidManifest.xml`. Nessun comando invia file allo store.

## Cosa provare sul telefono

1. Avviare in modalità aereo. Controllare che la porta, il gatto e i pulsanti restino visibili con la navigazione a gesti e con i tre tasti.
2. Entrare in partita e usare Indietro per tornare alla mappa. Dalla schermata principale Indietro lascia il gioco in secondo piano.
3. Finire un livello e riaprire l’app. Controllare i progressi, l’audio e i colpetti con le rispettive opzioni accese e spente.
4. Toccare Condividi e annullare il selettore di sistema. Verificare che il gioco resti aperto e che il testo contenga il link web pubblico.

La [WebView carica risorse locali](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content) sotto l’origine HTTPS riservata `appassets.androidplatform.net`. Il manifest non chiede permessi. L’unica navigazione speciale apre il selettore di testo con un gesto dell’utente. Il canale dedicato ai [colpetti di sistema](https://developer.android.com/develop/ui/views/haptics/haptic-feedback) accetta tre eventi dalla pagina locale.
