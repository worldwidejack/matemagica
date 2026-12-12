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
    // Attiva solo la copia completa. Le schede aperte conservano lo stato
    // della partita e non devono chiudersi per sbloccare le nuove aperture.
    await self.skipWaiting();
  })());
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

// La pagina di ingresso è piccola e indica i nomi dei file di questa uscita.
// In rete chiedila al sito. Fuori rete, con una connessione bloccata o se il
// server non risponde correttamente, usa l'ultima versione completa.
async function apriGioco(req) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const pagina = await fetch(req, { cache: 'no-store', signal: controller.signal });
    if (pagina.ok && !pagina.redirected && pagina.headers.get('content-type')?.includes('text/html')) {
      return pagina;
    }
  } catch {
    // Anche un dispositivo che risulta connesso può essere senza Internet.
  } finally {
    clearTimeout(timeout);
  }
  const cache = await caches.open(VERSIONE);
  return (await cache.match('/')) ?? fetch(req);
}

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // /gioca passa anche attraverso le vecchie installazioni che servivano
  // sempre la stessa copia di / e /index.html, indipendentemente dalla query.
  if (req.mode === 'navigate' && ['/', '/index.html', '/gioca', '/gioca/'].includes(url.pathname)) {
    evento.respondWith(apriGioco(req));
    return;
  }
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
