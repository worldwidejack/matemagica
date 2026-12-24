// Node 24+ e Playwright. Prova ingressi e uscite, senza simulare vittorie.
// node scripts/controlla-viaggio.mjs http://localhost:4173/gioca [--webkit] [--piccolo]
// CATTURE_TEST salva i fotogrammi, LIVELLI_TEST=5,6,40 limita la serie.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { SENTIERO, SENTIERO_BASE, livelliTappa } from '../src/content/sentiero.ts';

const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const url = new URL(process.argv[2]);
const safari = process.argv.includes('--webkit');
const piccolo = process.argv.includes('--piccolo');
const viewport = piccolo ? { width: 320, height: 568 } : { width: 375, height: 812 };
const livelloTest = process.env.LIVELLI_TEST?.split(',').map(Number);
const livelli = SENTIERO.filter((l) =>
  livelloTest
    ? livelloTest.includes(l.numero)
    : l.numero <= 49 || [50, 121, SENTIERO.length].includes(l.numero),
);
assert(livelli.length);
const foto = process.env.CATTURE_TEST;
if (foto) await mkdir(foto, { recursive: true });
const browser = safari
  ? await webkit.launch()
  : await chromium.launch({ channel: process.env.CHROME_CHANNEL });
const guasti = [];
const p = await browser.newPage({
  ...devices[safari ? 'iPhone 13' : 'Pixel 7'],
  viewport,
  screen: viewport,
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
  serviceWorkers: 'block',
  timezoneId: 'Europe/Rome',
});
p.setDefaultTimeout(6500);
p.setDefaultNavigationTimeout(20000);
p.on('pageerror', (e) => guasti.push(e.message));
const tasto = (name) => p.getByRole('button', { name, exact: true }).first();
const azione = (n) => p.locator('button[data-livello="' + n + '"]');

function profilo(l) {
  const fatti = SENTIERO.slice(0, l.numero - 1);
  return {
    benvenuto: { fatto: true, obiettivo: 1 },
    muto: true,
    vibrazione: false,
    stelleLivelli: Object.fromEntries(fatti.map((x) => [x.id, 1 + (x.numero % 3)])),
    carte: fatti.map((x) => x.storia).filter(Boolean),
    spiegazioniViste: [...new Set(fatti.map((x) => x.gioco))],
    bravura: { [l.gioco]: l.limiti[1] },
  };
}

async function misura(etichetta) {
  const sforamenti = await p.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const v = document.documentElement;
    const dx = v.scrollWidth - innerWidth,
      dy = v.scrollHeight - innerHeight;
    const errori = [];
    const doppio = document.querySelector('.osservatorio:has(.coppie-stelle, .confronto) > .assistente');
    if (doppio?.getClientRects().length) errori.push('Secondo gatto visibile');
    if (dx > 1 || dy > 1) errori.push('pagina +' + dx + ' × ' + dy + ' px');
    for (const e of document.querySelectorAll('button, [role=button]')) {
      if (!e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue;
      const { top, right, bottom, left } = e.getBoundingClientRect();
      if (top < -1 || left < -1 || right > innerWidth + 1 || bottom > innerHeight + 1)
        errori.push(
          (e.ariaLabel || e.textContent).trim().slice(0, 40) +
            ' ' +
            [left, top, right, bottom].map(Math.round).join('/'),
        );
    }
    return errori;
  });
  if (sforamenti.length) guasti.push(etichetta + ' · ' + sforamenti.join(', '));
  if (foto) await p.screenshot({ path: join(foto, etichetta + '.png') });
}

async function verifica(l) {
  const n = l.numero;
  const dati = profilo(l);
  await p.evaluate((state) => {
    const v = JSON.stringify({ state, version: 6 });
    for (const k of ['matemagica-profilo', 'matemagica-profilo-copia']) localStorage.setItem(k, v);
    history.replaceState(null, '', location.pathname);
  }, dati);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await azione(n).waitFor();
  await p
    .locator('[data-capitolo="' + l.tappa + '"][data-passi="' + livelliTappa(l.tappa).indexOf(l) + '"]')
    .first()
    .waitFor();
  await misura(l.id + '-mappa');
  if (l.tappa > 1 && livelliTappa(l.tappa)[0] === l) {
    await tasto('Tappa precedente').tap();
    await p
      .locator('[data-capitolo="' + (l.tappa - 1) + '"][data-passi="' + livelliTappa(l.tappa - 1).length + '"]')
      .first()
      .waitFor();
    await tasto('Tappa successiva').tap();
    await azione(n).waitFor();
  }
  await azione(n).tap();
  // L'ordine delle costellazioni successive dipende dall'ordinamento del browser.
  // Verifichiamo la partita proposta da quella stessa istanza.
  await p.waitForFunction(() => ['spiegazione', 'partita'].includes(history.state?.mm2?.tipo));
  const gioco = await p.evaluate(() => history.state.mm2.gioco);
  if (n <= SENTIERO_BASE.length) assert.equal(gioco, l.gioco);
  const partita = p.locator(gioco === 'stormo' ? '.sul-filo' : '[data-gioco="' + gioco + '"]');
  await p.locator('[data-intro="' + gioco + '"]').waitFor();
  assert.equal(await p.locator('[data-gioco], .sul-filo, .animate-timer, .animate-lampo').count(), 0);
  const esempio = tasto('Rivedi l’esempio');
  if (await esempio.isVisible()) await esempio.tap();
  await p.locator('.vi-esempio').waitFor();
  await misura(l.id + '-intro');
  await tasto('Inizia').tap();
  await partita.waitFor();
  assert.equal(await p.evaluate(() => history.state.mm2.livello), l.id);
  // Il movimento ridotto non deve nascondere le operazioni a tempo.
  if (gioco === 'catena') {
    const visibile = await p
      .waitForFunction(
        () =>
          Array.from(document.querySelectorAll('.animate-lampo')).some(
            (e) => Number(getComputedStyle(e).opacity) > 0.6,
          ),
        undefined,
        { timeout: 1450 },
      )
      .catch(() => null);
    if (!visibile) guasti.push(l.id + ' · Catena senza numeri leggibili con movimento ridotto');
  }
  await misura(l.id + '-' + gioco);
  await tasto('Esci').tap();
  await azione(n).waitFor();
  const dopo = await p.evaluate(() => JSON.parse(localStorage['matemagica-profilo']).state);
  assert.deepEqual(dopo.stelleLivelli, dati.stelleLivelli);
  assert.deepEqual(dopo.carte, dati.carte);
  assert(dopo.muto && !dopo.vibrazione && dopo.benvenuto.obiettivo === 1);
}
try {
  console.log(safari ? 'WebKit' : 'Chromium', viewport);
  await p.goto(url.href, { waitUntil: 'domcontentloaded' });
  for (const l of livelli) {
    try {
      await verifica(l);
      if (l.numero % 5 === 0 || l.numero > 40) console.log(l.id, '· ritorno verificato');
    } catch (e) {
      guasti.push(l.id + ' ' + e.message.slice(0, 300));
      if (foto) await p.screenshot({ path: join(foto, l.id + '-errore.png') });
      if (guasti.filter((s) => s.includes('Timeout')).length >= 4) break;
    }
  }
  assert.equal(guasti.length, 0, guasti.join('\n'));
  console.log('Verificati ' + livelli.length + ' ingressi e ritorni, compresi salvataggi e ingombri.');
} finally {
  await browser.close();
}
