// Prove di tempo con l'orologio di Playwright in un profilo isolato.
// node scripts/controlla-avvio.mjs http://localhost:4173/gioca [--webkit]
import assert from 'node:assert/strict';
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const safari = process.argv.includes('--webkit');
const browser = safari ? await webkit.launch() : await chromium.launch({ channel: process.env.CHROME_CHANNEL });
const p = await browser.newPage({
  ...devices[safari ? 'iPhone 13' : 'Pixel 7'], serviceWorkers: 'block',
  reducedMotion: 'reduce', deviceScaleFactor: 1, timezoneId: 'Europe/Rome',
});
const errori = [];
p.on('pageerror', (e) => errori.push(e.message));
p.setDefaultTimeout(5000);
const bottone = (name) => p.getByRole('button', { name, exact: true });
const stato = () => p.evaluate(() => JSON.parse(localStorage['matemagica-profilo']).state);
const timer = p.locator('.animate-timer');
const via = () => bottone('Inizia').tap();
const attendi = (ms) => p.clock.fastForward(ms);
const vite = (n) => p.getByLabel(n + ' vite').waitFor();
const durata = () => timer.evaluate((b) => b.getAnimations()[0].effect.getTiming().duration);
const casa = (n) => p.locator('[data-livello="' + n + '"]');
async function prima(n, vecchiaScheda) {
  await p.evaluate(({ n, vecchiaScheda }) => {
    const stelleLivelli = Object.fromEntries(Array.from({ length: n }, (_, i) => ['L' + (i + 1), 2]));
    const state = { muto: true, vibrazione: false, xp: 125, partite: n, stelleLivelli };
    for (const k of ['matemagica-profilo', 'matemagica-profilo-copia']) {
      localStorage.setItem(k, JSON.stringify({ state, version: 6 }));
    }
    history.replaceState(vecchiaScheda ? { profondita: 1, mm2: vecchiaScheda } : null, '', location.pathname);
  }, { n, vecchiaScheda });
  await p.reload();
}
async function lettura(gioco) {
  await p.locator(gioco ? '[data-intro="' + gioco + '"]' : '[data-intro]').waitFor();
  const prima = await stato();
  await attendi(90000);
  assert.equal(await p.locator('.animate-lampo, .animate-timer, .sul-filo, [data-gioco], [aria-label$=" vite"]').count(), 0);
  assert.deepEqual(await stato(), prima);
  assert(await bottone('Inizia').isVisible());
}
async function nascondi(hidden) {
  await p.evaluate((v) => {
    Object.defineProperty(document, 'hidden', { value: v, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}
try {
  await p.clock.install();
  await p.goto(process.argv[2]);
  await prima(1);
  await casa(2).tap();
  await lettura('spazio');
  await p.goBack();
  await casa(2).waitFor();
  await p.goForward();
  await lettura('spazio');
  await via();
  await vite(3);
  assert.equal(await durata(), 10500);
  await attendi(3000);
  await bottone('Pausa').tap();
  await bottone('Riprendi').waitFor();
  await nascondi(true);
  await attendi(30000);
  await nascondi(false);
  await timer.waitFor({ state: 'hidden' });
  assert.equal(await timer.count(), 1);
  assert.equal(await timer.evaluate((b) => getComputedStyle(b).animationPlayState), 'paused');
  await bottone('Riprendi').tap();
  await attendi(5000);
  await vite(3);
  await attendi(3000);
  await vite(2);
  assert.match(await p.locator('.battuta').innerText(), /tempo scaduto/i);
  await attendi(1900);
  await timer.waitFor();
  for (const rimaste of [1, 0]) {
    await attendi(12000);
    await vite(rimaste);
    await attendi(1900);
  }
  await p.locator('.vi-esito').waitFor();
  assert.equal((await stato()).partite, 2);
  await p.locator('.vi-esito .vi-gioca').tap();
  await vite(3);
  assert.equal(await timer.count(), 1);
  assert.equal(await durata(), 10500);
  await p.reload();
  await lettura('spazio');
  await bottone('Rivedi l’esempio').tap();
  await p.locator('.vi-esempio').waitFor();
  await bottone('Esci').tap();
  await casa(2).waitFor();
  assert.equal((await stato()).partite, 2);
  console.log('90 s di lettura, cronologia, pausa, ripresa, scadenze, retry e reload verificati.');

  await prima(9);
  await casa(10).tap();
  await lettura('catena');
  await via();
  const lampi = p.locator('.animate-lampo');
  await lampi.first().waitFor({ state: 'attached' });
  assert.equal(await timer.count(), 0);
  const voci = await lampi.allInnerTexts();
  assert.equal(voci.length, 4);
  const totale = voci.reduce((x, v) => x + Number(v.replace('−', '-').replaceAll(' ', '')), 0);
  await nascondi(true);
  await attendi(30000);
  await nascondi(false);
  await bottone('Riprendi').waitFor();
  assert.equal(await lampi.count(), 4);
  await bottone('Riprendi').tap();
  await attendi(7200);
  assert.equal(await durata(), 8000);
  await bottone('Risposta ' + totale).tap();
  await attendi(1000);
  await vite(3);
  await lampi.first().waitFor({ state: 'attached' });
  await bottone('Esci').tap();
  await casa(10).waitFor();
  await attendi(60000);
  assert.equal((await stato()).partite, 9);
  console.log('Catena interrotta in lettura, ripresa, soluzione a tocco e uscita verificate.');

  await prima(43, { tipo: 'partita', gioco: 'sudoku', livello: 'L44' });
  await casa(44).waitFor();
  await casa(44).tap();
  await lettura();
  assert.equal(await p.evaluate(() => history.state.mm2.livello), 'L45');
  await prima(44);
  await casa(44).tap();
  assert.equal(await p.evaluate(() => history.state.mm2.livello), 'L45');
  await prima(45);
  await casa(45).waitFor();
  await bottone('Tappa precedente').tap();
  await bottone('Livelli e stelle del capitolo').tap();
  assert.equal(await p.locator('dialog li').count(), 4);
  await bottone('Chiudi').tap();
  await bottone('Giochi').tap();
  await p.getByRole('button', { name: /Lampo misto/ }).tap();
  await lettura('misto');
  await via();
  await vite(3);
  await bottone('Esci').tap();
  await bottone('Gioca la sfida').first().tap();
  await lettura();
  await via();
  await p.locator('[data-gioco]').waitFor();
  await bottone('Esci').tap();
  await attendi(60000);
  assert.equal((await stato()).partite, 45);
  assert.deepEqual(errori, []);
  console.log('Vecchio L44, carta L45, cambio costellazione, Sala e Sfida del giorno verificati.');
} catch (e) {
  console.error(errori, await p.locator('body').innerText());
  throw e;
} finally {
  await browser.close();
}
