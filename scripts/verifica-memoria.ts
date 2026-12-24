/** Test in Node. Tutte le letture e scritture passano per una memoria finta privata. */
import assert from 'node:assert/strict';
import { CHIAVE_ACCORDO, primoAccordo, salvaAccordo } from '../src/viaggio/partitura.ts';
import { titolo, traguardo, invito } from '../src/viaggio/capitoli.ts';
import { livelloAperto, livelloCorrente, livelloDiStoria } from '../src/ui/progressi.ts';
import { SENTIERO, livelliTappa, TAPPE_TOTALI } from '../src/content/sentiero.ts';
import { archivioProfilo, avvisoMemoria, memoria } from '../src/profilo/memoria.ts';

const archivio = new Map<string, string>();
let piena = false;
let vietata = false;
const simulazione = {
  getItem: (k: string) => archivio.get(k) ?? null,
  setItem(k: string, v: string) {
    if (piena) throw new DOMException('Piena', 'QuotaExceededError');
    archivio.set(k, v);
  },
  removeItem: (k: string) => archivio.delete(k),
};
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  get() {
    if (vietata) throw new DOMException('Vietata', 'SecurityError');
    return simulazione;
  },
});

const k = 'matemagica-profilo';
const { useProfilo } = await import('../src/profilo/store.ts');
const stato = useProfilo.getState;
const carica = () => useProfilo.persist.rehydrate();
const dati = () => JSON.parse(archivio.get(k)!);
assert.equal(stato().partite, 0);
assert.equal(avvisoMemoria(), null);

for (let version = 1; version <= 6; version++) {
  const state = {
    xp: 991, partite: 33, streak: { giorni: 4, ultimoGiorno: '2026-12-10' },
    muto: true, record: { bersaglio: 245 }, bravura: { bersaglio: 3.75 },
    ...(version >= 2 && { stelleLivelli: { L1: 3, L2: 2, L41: 1 }, carte: ['gauss'] }),
    ...(version >= 3 && { benvenuto: { fatto: true, obiettivo: 5 } }),
    ...(version >= 4 && { vibrazione: false, stat: { giuste: 89 }, giorniGiocati: ['2026-12-10'] }),
    ...(version >= 5 && { strade: [22] }),
    ...(version >= 6 && { giro: { fatti: 13, difficolta: 4 } }),
  };
  archivio.set(k, JSON.stringify({ state, version }));
  await carica();
  assert.equal(stato().xp, 991);
  assert.equal(stato().benvenuto.fatto, true);
  assert.equal(stato().benvenuto.obiettivo, version >= 3 ? 5 : 3);
  assert.equal(stato().muto, true);
  assert.equal(stato().vibrazione, version < 4);
  assert.equal(stato().stat.giuste, version >= 4 ? 89 : 0);
  assert.equal(stato().bravura.bersaglio, 3.75);
  assert.equal(stato().record.bersaglio, 245);
  assert.deepEqual(stato().stelleLivelli, state.stelleLivelli ?? {});
  assert.deepEqual(stato().carte, state.carte ?? []);
  assert.deepEqual(stato().strade, state.strade ?? []);
  assert.deepEqual(stato().giro, state.giro ?? { fatti: 0, difficolta: 0 });
  assert.equal(dati().version, 6);
}

const partita = { gioco: 'bersaglio', punteggio: 300, stelle: 3, bravuraDopo: 4.5, giuste: 2 } as const;
piena = true;
stato().registraPartita(partita);
assert.equal(stato().partite, 34);
assert.equal(dati().state.partite, 33);
assert(avvisoMemoria());
memoria.setItem('mano', '3 − 1');
assert.equal(memoria.getItem('mano'), '3 − 1');
await carica();
assert.equal(stato().partite, 34);
piena = false;
memoria.removeItem('mano');
assert.equal(memoria.getItem('mano'), null);
stato().setMuto(false);
assert.equal(avvisoMemoria(), null);
assert.equal(dati().state.partite, 34);

const integro = archivio.get(k)!;
archivio.set(k, '{"state":');
await carica();
assert.equal(stato().partite, 34);
assert(avvisoMemoria());
stato().setMuto(true);
assert.equal(dati().state.partite, 34);

const rotto = JSON.parse(integro);
Object.assign(rotto.state, {
  stat: { giuste: 113, partitePerGioco: null }, registraPartita: false,
  giornata: { giochi: null }, carte: ['gauss', null], sfide: { '2026-12-10': { gioco: 'ignoto' } },
  stelleLivelli: { L1: 3, L2: -1 }, giro: { fatti: 31, difficolta: 42 }, streak: null,
});
archivio.set(k, JSON.stringify(rotto));
await carica();
stato().registraPartita(partita);
assert.equal(stato().stat.giuste, 115);
assert.equal(stato().giro.fatti, 31);
assert.equal(stato().giro.difficolta, 0);
assert.equal(stato().partite, 35);
assert.deepEqual(stato().carte, ['gauss']);
assert.deepEqual(stato().stelleLivelli, { L1: 3 });
assert.deepEqual(stato().sfide, {});

archivio.delete(k + '-copia');
archivio.set(k, 'profilo incompleto');
await carica();
stato().registraPartita(partita);
assert.equal(archivio.get(k + '-danneggiato'), 'profilo incompleto');
assert.equal(primoAccordo(), 3);
salvaAccordo(4);
salvaAccordo(17);
assert.equal(primoAccordo(), 4);
assert.ok(archivio.has(CHIAVE_ACCORDO));
stato().azzera();
assert.ok(!archivio.has(CHIAVE_ACCORDO));
assert.equal(primoAccordo(), 3);
for (const l of SENTIERO) {
  const passo = 1 + livelliTappa(l.tappa).indexOf(l);
  assert.ok(titolo(l.tappa));
  assert.ok(invito(l.tappa, passo - 1));
  assert.ok(traguardo(l.tappa, passo));
}
assert.equal(dati().state.xp, 0);
assert.equal(archivio.has(k + '-danneggiato'), false);
assert.equal(archivio.get(k + '-copia'), archivio.get(k));

// Il numero in mappa può cambiare senza spostare un singolo dato storico.
assert.equal(SENTIERO.length, 339);
assert.equal(TAPPE_TOTALI, 68);
assert.deepEqual(livelliTappa(9).map((l) => l.id), ['L41', 'L42', 'L43', 'L45']);
assert.equal(livelloDiStoria('stella-orsa-maggiore')?.numero, 44);
assert.equal(livelloDiStoria('stella-cassiopea')?.numero, 49);
for (let t = 1; t <= TAPPE_TOTALI; t++) {
  const livelli = livelliTappa(t);
  assert.equal(livelli.length, t === 9 ? 4 : 5);
  assert.ok(livelli.slice(0, -1).every((l) => !l.storia));
}
for (const [i, l] of SENTIERO.entries()) {
  assert.equal(l.numero, i + 1);
  assert.equal(l.id, 'L' + (i < 43 ? i + 1 : i + 2));
  assert.equal(l.precedenti, SENTIERO.slice(0, i).filter((x) => x.gioco === l.gioco).length);
  assert.deepEqual(l.debutto, !l.precedenti);
  assert.ok(l.limiti[0] >= 0 && l.limiti[0] <= l.limiti[1] && l.limiti[1] <= 10);
}
for (const n of [42, 43, 44, 45, 46, 49, 50, 339, 340]) {
  const stelleLivelli = Object.fromEntries(Array.from({ length: n }, (_, i) => ['L' + (i + 1), i % 3 + 1]));
  const carte = SENTIERO.filter((l) => stelleLivelli[l.id] && l.storia).map((l) => l.storia!);
  const state = { stelleLivelli, carte, xp: 4300, partite: n, stat: { treStelle: 12 }, record: { cubi: 315 } };
  archivio.set(k, JSON.stringify({ state, version: 6 }));
  await carica();
  const prima = stato();
  assert.deepEqual(prima.stelleLivelli, stelleLivelli);
  assert.deepEqual(prima.carte, carte);
  assert.equal(prima.xp, 4300);
  assert.equal(prima.stat.treStelle, 12);
  assert.equal(prima.record.cubi, 315);
  const corrente = livelloCorrente(prima.stelleLivelli);
  assert.equal(corrente, Math.min(338, n - Number(n >= 44)));
  assert(livelloAperto(corrente, prima.stelleLivelli));
  if (n === 43 || n === 44) {
    assert(!livelloAperto(corrente + 1, prima.stelleLivelli));
    const l = SENTIERO[corrente]!;
    const esito = { ...partita, gioco: l.gioco, livello: l.id, storia: l.storia };
    const r = stato().registraPartita(esito);
    assert.equal(r.tappaCompletata, 9);
    assert.equal(r.cartaNuova, 'stella-orsa-maggiore');
    assert.equal(stato().registraPartita(esito).cartaNuova, undefined);
    await carica();
    assert.equal(stato().stelleLivelli.L44, stelleLivelli.L44);
    assert.equal(stato().stelleLivelli.L45, 3);
    assert.equal(stato().carte.length, 9);
    assert.equal(livelloCorrente(stato().stelleLivelli), 44);
  }
}
stato().azzera();
stato().saltaATappa(10);
assert.equal(stato().stelleLivelli.L44, undefined);
assert.equal(stato().stelleLivelli.L45, 1);
assert.equal(livelloCorrente(stato().stelleLivelli), 44);
console.log('339 livelli, 68 tappe, 9 profili v6, salto tappa, stelle e carte verificate.');

const futuro = JSON.stringify({ state: { xp: 811, nuovo: true }, version: 42 });
archivio.set(k, futuro);
await carica();
stato().setMuto(true);
assert.equal(stato().xp, 811);
assert.equal(archivio.get(k), futuro);
assert(avvisoMemoria());

const locale = archivioProfilo(6);
vietata = true;
assert.equal(locale.getItem('vietata'), null);
locale.setItem('vietata', { state: { partite: 3 }, version: 6 });
assert.deepEqual(locale.getItem('vietata'), { state: { partite: 3 }, version: 6 });
vietata = false;
assert.equal(archivio.has('vietata'), false);
assert(avvisoMemoria());

console.log('Memoria · profili v1–v6, quota, recupero, dati parziali, azzeramento, versione futura e accesso negato verificati.');
