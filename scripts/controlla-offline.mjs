// Node 24+ e Playwright. Servono HTTPS o un server di anteprima locale.
import assert from 'node:assert/strict';

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const url = new URL(process.argv[2]);
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
try {
  const contesto = await browser.newContext({
    ...devices['Pixel 7'],
    serviceWorkers: 'allow',
    deviceScaleFactor: 1,
  });
  const pagina = await contesto.newPage();
  const errori = [];
  pagina.on('pageerror', (err) => errori.push(err.message));
  pagina.on('response', (r) => {
    if (r.status() >= 400 && new URL(r.url()).origin === url.origin) errori.push(r.status() + ' ' + r.url());
  });
  const primo = pagina.locator('button[data-livello="1"]');
  await pagina.goto(url.href);
  await primo.waitFor();
  await pagina.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 });
  console.log(
    await pagina.evaluate(async () => {
      const nome = (await caches.keys()).find((k) => k.startsWith('matemagica-offline-'));
      if (!nome) throw Error('Cache mancante');
      const file = await (await caches.open(nome)).keys();
      return { nome, risorse: file.length };
    }),
  );
  async function misura(dove) {
    const dati = await pagina.evaluate(
      () =>
        new Promise((resolve) => {
          const ms = [];
          function conta(t) {
            ms.push(t);
            if (t - ms[0] < 2000) return requestAnimationFrame(conta);
            const intervalli = ms
              .slice(1)
              .map((v, i) => v - ms[i])
              .sort((a, b) => a - b);
            resolve({
              fps: Math.round((1000 * intervalli.length) / (t - ms[0])),
              p95ms: Math.round(intervalli[Math.floor(intervalli.length * 0.95)]),
              oltre100ms: intervalli.filter((x) => x > 100).length,
            });
          }
          requestAnimationFrame(conta);
        }),
    );
    console.log(dove, dati);
  }
  await misura('Mappa');
  await contesto.setOffline(true);
  await pagina.reload();
  await primo.tap();
  await pagina.getByRole('button', { name: 'Inizia' }).tap();
  await pagina.locator('[aria-label="Equilibrio 1 di 3"]').waitFor();
  await pagina.getByRole('button', { name: 'Uccellino 3', exact: true }).tap();
  await pagina.getByRole('button', { name: 'Uccellino 4', exact: true }).tap();
  await pagina.locator('[aria-label="Equilibrio 2 di 3"]').waitFor();
  await misura('Sul filo');
  await pagina.goto(url.origin + '/');
  await primo.waitFor();
  await pagina.goto(url.href + '?gioco=giro');
  await pagina.getByRole('button', { name: 'Esci dal giro' }).tap();
  await primo.waitFor();
  assert.deepEqual(errori, []);
  console.log('Offline verificato su /gioca, Sul filo, /, Giro e ritorno.');
} finally {
  await browser.close();
}
