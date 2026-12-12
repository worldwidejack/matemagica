// Prova su un browser isolato. Node 24+ e Playwright disponibili nell'ambiente di test.
// node scripts/controlla-continuita.mjs http://localhost:4173/gioca [--webkit] [--ridotto]
// PLAYWRIGHT_MODULE e CHROME_CHANNEL consentono di usare un'installazione esterna.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { soluzioni } from '../src/citta/pesi.ts';
import { formano } from '../src/games/coppie/logica.ts';
import { opera } from '../src/games/bersaglio/logica.ts';
import { SENTIERO } from '../src/content/sentiero.ts';

const tasto = (p, name) => p.getByRole('button', { name, exact: true }).first();
const stato = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('matemagica-profilo'))?.state);
const attesa = { timeout: 6000 };

// L1–L5: usiamo solo i numeri e le consegne effettivamente visibili, con tocchi reali.
async function sulFilo(p, provaErrore) {
  for (let giro = 1; giro <= 3; giro++) {
    await p.locator('[aria-label="Equilibrio ' + giro + ' di 3"]').waitFor(attesa);
    const fila = await p
      .locator('[aria-label^="Uccellino "]')
      .evaluateAll((a) => a.map((b) => +b.ariaLabel.split(' ')[1]));
    const meta = Number(await p.locator('.sinistro .ottone').innerText());
    const posti = giro === 3 ? 3 : 2;
    const [giusta] = soluzioni({ fila, meta, posti });
    assert(giusta, 'Nessuna combinazione per ' + meta);
    const tocca = (n) => tasto(p, 'Uccellino ' + n).tap();
    if (giro === 1 && provaErrore) {
      const altro = fila.find((n) => !giusta.includes(n));
      await tocca(giusta[0]);
      await tocca(altro);
      await p
        .getByText(/troppo|legger|riprova|cambia|ancora/i)
        .first()
        .waitFor(attesa);
      await tocca(altro);
      await tocca(giusta[1]);
    } else for (const n of giusta) await tocca(n);
  }
}

async function coppie(p) {
  const regola = await p.locator('.regola-stelle').innerText();
  const obiettivo = Number(regola.match(/\d+/)[0]);
  const tipo = ['prodotto', 'differenza', 'multiplo', 'primi'].find((t) => regola.includes(t)) ?? 'somma';
  const stelle = p.locator('.stellario [aria-label^="Stella "][tabindex="0"][aria-pressed="false"]');
  const numeri = (await stelle.allInnerTexts()).map(Number);
  while (numeri.length) {
    const n = numeri.shift();
    const j = numeri.findIndex((m) => formano({ tipo, obiettivo }, n, m));
    if (j === -1) continue;
    for (const k of [n, numeri.splice(j, 1)[0]]) {
      await stelle
        .and(p.getByLabel('Stella ' + k, { exact: true }))
        .first()
        .tap();
    }
  }
}

function valore(s) {
  const [a, b, c = 0] = s.match(/\d+/g).map(Number);
  if (s.includes('²')) return a * a + (b ?? 0);
  if (s.includes('×')) return a * b + c;
  if (s.includes('−')) return a - b + c;
  if (/[:÷]/.test(s)) return a / b + c;
  return a + b + c;
}

async function maggiore(p) {
  const pesi = p.locator('.confronto [role=button]');
  const [a, b] = await pesi.evaluateAll((a) => a.map((b) => b.ariaLabel));
  assert(Number.isFinite(valore(a)) && Number.isFinite(valore(b)), a + ' o ' + b);
  await pesi.nth(valore(a) > valore(b) ? 0 : 1).tap();
}

function cercaFusione(numeri, obiettivo) {
  for (const a of numeri)
    for (const b of numeri) {
      const resto = [...numeri];
      resto.splice(resto.indexOf(a), 1);
      if (!resto.includes(b)) continue;
      resto.splice(resto.indexOf(b), 1);
      for (const op of ['+', '−', '×', '÷']) {
        const r = opera(a, op, b);
        if (r !== null && (r === obiettivo || cercaFusione([...resto, r], obiettivo))) return [a, b, op];
      }
    }
}
async function bersaglio(p) {
  const meta = Number(await p.locator('.fusione .bagliore strong').innerText());
  const pianeti = p.locator('[data-pianeta]');
  for (let i = 0; i < 5; i++) {
    const numeri = (await pianeti.allInnerTexts()).map(Number);
    const [a, b, op] = cercaFusione(numeri, meta);
    await pianeti.nth(numeri.indexOf(a)).tap();
    await pianeti.nth(numeri.indexOf(b, a === b ? numeri.indexOf(a) + 1 : 0)).tap();
    await tasto(p, op).tap();
    if (opera(a, op, b) === meta) return;
  }
  assert.fail('Bersaglio irraggiungibile');
}

export async function giocaLivello(p, numero, provaErrore = false) {
  if (numero === 1) await sulFilo(p, provaErrore);
  else {
    const rispondi = { 2: coppie, 3: maggiore, 4: bersaglio, 5: coppie, 40: bilancia }[numero];
    assert(rispondi, 'Test dei livelli 1–5 e 40');
    for (let i = 1; i <= 30; i++) {
      const indicatore = p
        .locator('.battuta')
        .filter({ hasText: new RegExp('\\b' + i + '\\s*/') })
        .first();
      const totale = Number((await indicatore.innerText(attesa)).split('/').at(-1));
      assert(totale && totale >= i);
      await rispondi(p);
      if (i === totale) break;
    }
  }
  await p.waitForFunction(
    (id) => JSON.parse(localStorage.getItem('matemagica-profilo'))?.state.stelleLivelli[id] > 0,
    'L' + numero,
    attesa,
  );
  const s = await stato(p);
  console.log('L' + numero, s.stelleLivelli['L' + numero] + ' stelle', s.xp + ' XP');
}

// L40. Dal contenuto dei piatti ricostruiamo le equazioni, poi usiamo i pesi e il fermo.
async function bilancia(p) {
  const { FORME, scriviNumero, valoriPossibili } = await import('../src/games/bilancia/logica.ts');
  const vista = p.locator('[data-gioco="bilancia"] main');
  const domanda = await vista.getByText('quanto pesa?', { exact: true }).locator('..').textContent();
  const forma = FORME.findIndex((n) => domanda.includes(n));
  const righe = vista.locator('div > p:first-child + div > div > div:first-child');
  const piatto = (s) => ({
    forme: FORME.map((f) => s.split(f).length - 1),
    peso: Number(s.match(/\d+/)?.[0] ?? 0),
  });
  const pesi = await righe.evaluateAll((gruppi) => gruppi.map((g) => [...g.children].map((c) => c.textContent)));
  const bilance = pesi.map(([a, b]) => ({ sinistra: piatto(a), destra: piatto(b) }));
  const risposte = valoriPossibili(bilance, FORME.length, forma, -15, 15);
  assert.equal(risposte.size, 1, JSON.stringify(pesi));
  const [numero] = risposte;
  let resto = Math.abs(numero);
  for (const n of [10, 5, 2, 1])
    while (resto >= n) {
      await tasto(p, 'Peso ' + scriviNumero(Math.sign(numero) * n)).tap();
      resto -= n;
    }
  const fermo = tasto(p, 'Sfila il fermo per provare');
  await fermo.scrollIntoViewIfNeeded();
  const b = await fermo.boundingBox();
  const { x, width } = await fermo.locator('..').boundingBox();
  const y = b.y + b.height / 2;
  await p.mouse.move(b.x + b.width / 2, y);
  await p.mouse.down();
  await p.mouse.move(x + width - 6, y, { steps: 10 });
  await p.mouse.up();
}

const profilo = 'matemagica-profilo';
const giorno = '2026-12-12';

// Dati di prova sintetici, ridotti ai valori necessari. Con SALVATAGGIO_TEST si
// può ripetere la prova anche con il salvataggio integrale del browser di test.
function esempio() {
  const gioco = { mosse: [], vie: [], bis: false, aiuto: false, errori: 0 };
  const v6 = JSON.stringify({
    version: 6,
    state: {
      muto: true,
      vibrazione: false,
      benvenuto: { fatto: true, obiettivo: 3, motivo: '' },
      stelleLivelli: { L1: 3, L2: 3, L3: 3, L4: 3, L5: 3 },
      carte: ['gauss'],
      strade: [22],
      xp: 478,
      partite: 7,
      giro: { fatti: 0, difficolta: 0 },
      record: { stormo: 300 },
    },
  });
  return {
    [profilo]: v6,
    [profilo + '-copia']: v6,
    'matemagica-doppio-v1': JSON.stringify({
      giorni: {
        [giorno]: {
          ...gioco,
          vie: [
            [
              { i: 0, j: 1, op: '×' },
              { i: 0, j: 1, op: '−' },
            ],
          ],
          bis: true,
          coppia: 'ospite',
          indice: 0,
          segno: '+',
        },
      },
      fatti: 0,
      livello: 0,
      libera: { ...gioco, mosse: [{ i: 0, j: 1, op: '×' }] },
    }),
    'matemagica-sosta-v1': JSON.stringify({
      progresso: { fatti: 0, difficolta: 0 },
      indice: 1,
      scelte: ['a'],
      banco: { mosse: [] },
    }),
    'matemagica-concerto-v1': JSON.stringify({ 0: [6, 9] }),
  };
}

function conProgresso(dati, n) {
  const livelli = SENTIERO.slice(0, n);
  const v6 = JSON.parse(dati[profilo]);
  v6.state.stelleLivelli = Object.fromEntries(livelli.map((l) => [l.id, 3]));
  v6.state.carte = livelli.map((l) => l.storia).filter(Boolean);
  v6.state.bravura = { ...v6.state.bravura, bilancia: 8 };
  const testo = JSON.stringify(v6);
  return { ...dati, [profilo]: testo, [profilo + '-copia']: testo };
}

const gioca = (p, n) => p.locator('button[data-livello="' + n + '"]');
async function aCasa(p, n) {
  await gioca(p, n).first().waitFor(attesa);
  await tasto(p, 'Giochi').waitFor(attesa);
  await tasto(p, 'Modalità').waitFor(attesa);
  assert.equal(new URL(p.url()).search, '');
}

async function link(p, url, dati) {
  const prove = [
    ['?data=' + giorno, [/115/, /8 \+ \?/, /primo conto/i], 'Indietro'],
    ['?gioco=libero', [/Gioco libero/i, /4 × 5 = 20/], 'Indietro'],
    ['?gioco=giro', [/Tocca il più piccolo/, /\b16\b/, /12 ÷ 2/], 'Esci dal giro'],
    ['?due=22', [/22/, /Comincio io/], 'Esci dal gioco in due'],
    ['?gioco=cometa', [/Di sponda/, /Da 4 a 15/, /Lancia/], 'Torna al titolo'],
  ];
  for (const [q, controlli, uscita] of prove) {
    await p.goto(url + q);
    for (const r of controlli) await p.getByText(r).first().waitFor(attesa);
    await tasto(p, 'Attiva i suoni').waitFor(attesa);
    if (q.includes('data')) assert.doesNotMatch(await p.locator('body').innerText(), /8 × 15/);
    await p.goBack();
    await aCasa(p, 6);
    await p.goForward();
    await tasto(p, uscita).tap();
    await aCasa(p, 6);
    console.log(q, 'ripresa, Indietro, Avanti, uscita');
  }
  await p.reload();
  await aCasa(p, 6);
  const adesso = await p.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  for (const [k, v] of Object.entries(dati)) {
    assert.deepEqual(JSON.parse(adesso[k]), JSON.parse(v), 'Salvataggio cambiato: ' + k);
  }
  // Anche una scheda in cui la precedente versione aveva già memorizzato la home.
  await p.evaluate(() => history.replaceState({ mm2: { tipo: 'oggi' }, profondita: 0 }, ''));
  await p.reload();
  await aCasa(p, 6);
  console.log('Salvataggi v6 e scheda della vecchia versione');
}

async function capitolo(p, url) {
  await p.goto(url);
  await aCasa(p, 1);
  await tasto(p, 'Giochi').tap();
  await p
    .getByRole('button', { name: /Numero bersaglio/i })
    .first()
    .tap();
  await p.locator('[data-pianeta]').first().waitFor(attesa);
  await tasto(p, 'Esci').tap();
  await p.getByText('Sala giochi', { exact: true }).first().waitFor(attesa);
  await p.goBack();
  await aCasa(p, 1);
  for (let n = 1; n <= 5; n++) {
    await gioca(p, n).tap();
    await giocaLivello(p, n, n === 1);
    if (n === 1) {
      await p.getByText('3 + 4 = 7', { exact: true }).waitFor(attesa);
      await tasto(p, 'Suona la stella 7').tap();
    }
    if (n === 5) await tasto(p, 'Nuova carta').waitFor(attesa);
    if (n === 2) {
      await p.locator('.vi-esito .vi-gioca').tap();
      await p.locator('[data-gioco="piu-grande"]').waitFor(attesa);
      await tasto(p, 'Esci').tap();
    } else if (n === 5) await p.locator('.vi-esito .vi-gioca').tap();
    else await tasto(p, 'Viaggio').tap();
    await aCasa(p, n + 1);
    if (n === 1) {
      await p.reload();
      await aCasa(p, 2);
      await tasto(p, 'Suona la stella 1').tap();
      await tasto(p, 'Livelli e stelle del capitolo').tap();
      await p.getByRole('dialog').getByText('Sul filo', { exact: false }).first().waitFor(attesa);
      await tasto(p, 'Chiudi').tap();
      assert.equal(await p.evaluate(() => localStorage.getItem('matemagica-accordo-v1')), '3');
    }
  }
  const s = await stato(p);
  assert.deepEqual(s.carte, ['gauss']);
  assert.equal(s.partite, 5);
  console.log('Premio, riapertura, gioco libero, passaggio al secondo capitolo');
}

async function finale(p, url) {
  await p.goto(url);
  await aCasa(p, 40);
  await gioca(p, 40).tap();
  await giocaLivello(p, 40);
  const s = await stato(p);
  assert.equal(s.carte.length, 8);
  assert(s.carte.includes('ramanujan'));
  for (let i = 1; i <= 7; i++) await tasto(p, 'Suona la luce ' + i).tap();
  await p.getByLabel('Costellazione del gatto').waitFor(attesa);
  await p.locator('.vi-esito .vi-gioca').tap();
  await aCasa(p, 41);
  await p.reload();
  await aCasa(p, 41);
  await gioca(p, 41).tap();
  await tasto(p, 'Esci').tap();
  await aCasa(p, 41);
  console.log('Ramanujan, primo livello delle costellazioni, ritorno');
}

async function avvia() {
  const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
  const url = new URL(process.argv[2]);
  const isWebKit = process.argv.includes('--webkit');
  const breve = process.argv.includes('--rapido');
  const dati = process.env.SALVATAGGIO_TEST
    ? JSON.parse(await readFile(process.env.SALVATAGGIO_TEST, 'utf8'))
    : esempio();
  const browser = isWebKit
    ? await webkit.launch()
    : await chromium.launch({ channel: process.env.CHROME_CHANNEL });
  async function prova(file, verifica) {
    const localStorage = Object.entries(file).map(([name, value]) => ({ name, value }));
    const p = await browser.newPage({
      ...devices[process.env.PROFILO_TEST || (isWebKit ? 'iPhone 13' : 'Pixel 7')],
      timezoneId: 'Europe/Rome',
      serviceWorkers: 'block',
      storageState: { cookies: [], origins: [{ origin: url.origin, localStorage }] },
      reducedMotion: process.argv.includes('--ridotto') ? 'reduce' : 'no-preference',
    });
    const errori = [];
    p.on('pageerror', (e) => errori.push(e.message));
    p.setDefaultTimeout(7500);
    try {
      await verifica(p, url.href, file);
      assert.deepEqual(errori, []);
    } catch (e) {
      console.error(p.url(), errori, await p.locator('body').innerText());
      throw e;
    } finally {
      await p.close();
    }
  }
  try {
    await prova(dati, link);
    if (!breve) {
      await prova({}, capitolo);
      await prova(conProgresso(dati, 39), finale);
    }
  } finally {
    await browser.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await avvia();
