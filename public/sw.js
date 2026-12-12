/*
 * Una cache per versione. HTML, codice, font, icone e disegni di tutte le
 * scene entrano insieme. Il catalogo e le firme SHA-256 li scrive Vite.
 */
const VERSIONE = 'matemagica-sviluppo';
const FIRME = /* catalogo */ {};

self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const cache = await caches.open(VERSIONE);
    // addAll è atomico. Se manca un file o nel frattempo è cambiato il sito,
    // la versione già installata continua a funzionare anche senza rete.
    const richieste = Object.entries(FIRME).map(([url, integrity]) =>
      new Request(url, { integrity, cache: url.startsWith('/assets/') ? 'default' : 'no-cache' }),
    );
    await cache.addAll(richieste);
  })());
  // Niente skipWaiting: una partita in corso finisce con la versione con cui è iniziata.
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    // Solo cache del gioco, comprese quelle vecchie con la data nel nome.
    const nostra = /^matemagica-(?:offline-[a-f0-9]{24}|\d{12}|sviluppo)$/;
    const nomi = await caches.keys();
    await Promise.all(nomi.filter((nome) => nostra.test(nome) && nome !== VERSIONE).map((nome) => caches.delete(nome)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Anche /?due=22 apre la stessa pagina. La query resta nella barra e la legge l'app.
  const chiave = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!FIRME[chiave]) return;
  evento.respondWith((async () => {
    const cache = await caches.open(VERSIONE);
    const risposta = await cache.match(chiave);
    if (risposta) return risposta;
    // Raro: il sistema ha liberato spazio durante una sessione.
    return fetch(req);
  })());
});
