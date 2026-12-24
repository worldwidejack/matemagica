/**
 * Verifica di «Un solo tratto»: 5000 figure per fascia di difficoltà, più quelle fra una fascia
 * e l'altra. Ricalcola da zero (senza le funzioni del gioco) che la figura sia disegnata bene e
 * che si possa ripassare, poi misura i trucchi (la regola di papà).
 *
 *   node scripts/verifica-tratto.ts
 */
import { rngConSeme } from '../src/engine/caso.ts';
import * as g from '../src/games/tratto/logica.ts';

const rng = rngConSeme(24);
const N = 5000;
const PROVE = 20;
let problemi = 0;

function controlla(cond: boolean, msg: string) {
  if (cond) return;
  problemi++;
  if (problemi < 15) console.log('  ✗ ' + msg);
}

type Vicini = { t: number; a: number }[][];

function vicinato(r: g.RoundTratto): Vicini {
  const v: Vicini = r.punti.map(() => []);
  r.tratti.forEach(([a, b], t) => {
    v[a]?.push({ t, a: b });
    v[b]?.push({ t, a });
  });
  return v;
}

function connessa(v: Vicini): boolean {
  const visti = new Set([0]);
  for (const p of visti) for (const { a } of v[p] ?? []) visti.add(a);
  return visti.size === v.length;
}

/** Hierholzer: gira finché può, poi innesta i giri rimasti. */
function hierholzer(v: Vicini, da: number): number[] {
  const usati = new Set<number>();
  const pila = [da];
  const via: number[] = [];
  while (pila.length) {
    const p = pila[pila.length - 1]!;
    const u = v[p]?.find((x) => !usati.has(x.t));
    if (u) {
      usati.add(u.t);
      pila.push(u.a);
    } else via.push(pila.pop()!);
  }
  return via.reverse();
}

/** Cammino casuale fra i tratti liberi: ha ripassato tutto? */
function aCaso(v: Vicini, da: number, tratti: number): boolean {
  const usati = new Set<number>();
  let p = da;
  for (;;) {
    const libere = (v[p] ?? []).filter((x) => !usati.has(x.t));
    const u = libere[Math.floor(rng() * libere.length)];
    if (!u) return usati.size === tratti;
    usati.add(u.t);
    p = u.a;
  }
}

/**
 * Con che probabilità chi parte da `da` e va a caso ripassa tutto: conto esatto, senza Eulero.
 * L'accorto non entra in un punto senza altre linee libere, se può andare altrove.
 */
function riuscita(v: Vicini, da: number, tratti: number, accorto: boolean): number {
  const noti = new Map<string, number>();
  const cerca = (p: number, usati: number, fatti: number): number => {
    if (fatti === tratti) return 1;
    const k = `${p}:${usati}`;
    const noto = noti.get(k);
    if (noto !== undefined) return noto;
    const libere = (q: number, u: number) => (v[q] ?? []).filter((x) => !(u & (1 << x.t)));
    let mosse = libere(p, usati);
    if (accorto) {
      const aperte = mosse.filter((x) => libere(x.a, usati | (1 << x.t)).length > 0);
      if (aperte.length) mosse = aperte;
    }
    const q = mosse.length ? media(mosse.map((x) => cerca(x.a, usati | (1 << x.t), fatti + 1))) : 0;
    noti.set(k, q);
    return q;
  };
  return cerca(da, 0, 0);
}

const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** I tre giocatori che non ragionano. */
function giocatori(v: Vicini, tratti: number): { caso: number; dispari: number; accorto: number } {
  const tutti = v.map((_, p) => p);
  const dispari = tutti.filter((p) => v[p]!.length % 2);
  const caso = tutti.map((p) => riuscita(v, p, tratti, false));
  return {
    caso: media(caso),
    dispari: media((dispari.length ? dispari : tutti).map((p) => caso[p]!)),
    accorto: media(tutti.map((p) => riuscita(v, p, tratti, true))),
  };
}

/** La stessa figura girata o allo specchio ha la stessa impronta. */
function impronta(r: g.RoundTratto): string {
  const giri: ((c: number, w: number) => [number, number])[] = [
    (c, w) => [c, w], (c, w) => [-c, w], (c, w) => [c, -w], (c, w) => [-c, -w],
    (c, w) => [w, c], (c, w) => [-w, c], (c, w) => [w, -c], (c, w) => [-w, -c],
  ];
  return giri
    .map((giro) => {
      const ps = r.punti.map((p) => giro(p.c, p.r));
      const x0 = Math.min(...ps.map((p) => p[0]));
      const y0 = Math.min(...ps.map((p) => p[1]));
      const nomi = ps.map(([x, y]) => `${x - x0},${y - y0}`);
      return r.tratti.map(([a, b]) => [nomi[a], nomi[b]].sort().join('-')).sort().join(' ');
    })
    .sort()[0]!;
}

function corretta(r: g.RoundTratto, min: number, max: number, id: string): Vicini {
  const v = vicinato(r);
  const gradi = v.map((x) => x.length);
  const dispari = gradi.flatMap((x, p) => (x % 2 ? [p] : []));
  const n = r.tratti.length;
  controlla(connessa(v), `${id}: figura in più pezzi`);
  controlla(gradi.every((x) => x > 0), `${id}: punto senza tratti`);
  controlla(new Set(r.punti.map((p) => `${p.c},${p.r}`)).size === r.punti.length, `${id}: punti sovrapposti`);
  controlla(new Set(r.tratti.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`)).size === n, `${id}: tratto doppio`);
  controlla(n >= min && n <= max, `${id}: ${n} tratti fuori dalla forbice ${min}-${max}`);
  controlla(dispari.length === 0 || dispari.length === 2, `${id}: ${dispari.length} punti dispari`);
  const colonne = Math.max(...r.punti.map((p) => p.c)) + 1;
  const righe = Math.max(...r.punti.map((p) => p.r)) + 1;
  controlla((colonne <= 4 && righe <= 4) || (colonne <= 3 && righe <= 5), `${id}: reticolo ${colonne}×${righe}`);
  const mezzi = new Set<string>();
  for (const [a, b] of r.tratti) {
    const [p, q] = [r.punti[a]!, r.punti[b]!];
    controlla(Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)) === 1, `${id}: cappio o tratto fra punti lontani`);
    // Due diagonali incrociate sono gli unici tratti con lo stesso punto di mezzo.
    mezzi.add(`${p.c + q.c},${p.r + q.r}`);
  }
  controlla(mezzi.size === n, `${id}: diagonali incrociate`);

  // La soluzione trovata qui, quella del gioco, e le risposte sbagliate.
  const via = hierholzer(v, dispari[0] ?? 0);
  controlla(via.length === n + 1 && g.verifica(r, via), `${id}: il risolutore non la ripassa`);
  controlla(g.verifica(r, r.via), `${id}: la soluzione mostrata non è valida`);
  controlla(!g.verifica(r, via.slice(0, -1)), `${id}: accetta una figura non finita`);
  controlla(!g.verifica(r, [...via, via[via.length - 2]!]), `${id}: accetta un tratto ripassato`);
  controlla(!g.verifica(r, []), `${id}: accetta il foglio bianco`);
  controlla(new Set(r.punti.map((_, p) => g.dove(r, p))).size === r.punti.length, `${id}: due punti con lo stesso nome`);
  controlla(g.aiuti(r).length === 3 && g.soluzione(r).length <= 120, `${id}: aiuti o soluzione fuori misura`);
  return v;
}

/** Una prima mossa da `da` dopo la quale non si può più finire (ricerca completa, senza Eulero). */
function primaMossaFalsa(v: Vicini, da: number, tratti: number): boolean {
  const morti = new Set<string>();
  const riesce = (p: number, usati: number, fatti: number): boolean => {
    if (fatti === tratti) return true;
    const k = `${p}:${usati}`;
    if (morti.has(k)) return false;
    for (const u of v[p] ?? []) if (!(usati & (1 << u.t)) && riesce(u.a, usati | (1 << u.t), fatti + 1)) return true;
    morti.add(k);
    return false;
  };
  return (v[da] ?? []).some((u) => !riesce(u.a, 1 << u.t, 1));
}

/** Bivi, lungo la soluzione mostrata, dove almeno una mossa libera porta a bloccarsi. */
function bivi(v: Vicini, via: number[], tratti: number): number {
  const usati = new Set<number>();
  let quanti = 0;
  for (let i = 0; i + 1 < via.length; i++) {
    const libere = (v[via[i]!] ?? []).filter((x) => !usati.has(x.t));
    const finisce = (x: { t: number; a: number }) => {
      const resto = v.map((us) => us.filter((y) => y.t !== x.t && !usati.has(y.t)));
      return hierholzer(resto, x.a).length === tratti - usati.size;
    };
    if (libere.some((x) => !finisce(x))) quanti++;
    usati.add(libere.find((x) => x.a === via[i + 1])!.t);
  }
  return quanti;
}

// Tetti ai tre giocatori che non ragionano: a caso, da un punto dispari e poi a caso, a caso ma senza vicoli ciechi.
const FASCE = [
  { nome: '0–1', da: 0, a: 1, min: 4, max: 6, casoMax: 0.6, dispariMax: 0.95, accortoMax: 0.65, diverseMin: 40 },
  { nome: '2–4', da: 2, a: 4, min: 7, max: 9, casoMax: 0.2, dispariMax: 0.6, accortoMax: 0.25, diverseMin: 150 },
  { nome: '5–7', da: 5, a: 7, min: 10, max: 13, casoMax: 0.12, dispariMax: 0.45, accortoMax: 0.15, diverseMin: 150 },
  { nome: '8–10', da: 8, a: 10, min: 14, max: 18, casoMax: 0.08, dispariMax: 0.35, accortoMax: 0.1, diverseMin: 150 },
];

g.riserve().forEach((r, i) => {
  const f = FASCE[i]!;
  const x = giocatori(corretta(r, f.min, f.max, `riserva ${f.nome}`), r.tratti.length);
  controlla(x.caso <= f.casoMax && x.dispari <= f.dispariMax, `riserva ${f.nome}: troppo facile a caso`);
});

const soglia = (cond: boolean, msg: string) => {
  if (cond) return;
  problemi++;
  console.log('  ✗ soglia: ' + msg);
};

const pc = (x: number) => `${(x * 100).toFixed(1)}%`;
const riga = (celle: string[]) => console.log('  ' + celle.map((c, i) => c.padStart([5, 6, 6, 9, 14, 14, 16, 12, 11, 8, 13][i] ?? 8)).join(' |'));
console.log(`\nUn solo tratto: ${N} figure per fascia, ${PROVE} prove a caso per figura e per modo di partire\n`);
riga(['d', 'tratti', 'punti', 'tutte pari', 'partenze buone', 'caso da caso', 'caso da giusto', '1ª falsa', 'bivi falsi', 'diverse', 'ms medi/max']);

const trucchi: string[] = [];
let casoPrima = 1;
for (const f of FASCE) {
  let [caso, daDispari, accorto] = [0, 0, 0];
  let [pari, buone, daCaso, daGiusto, trappole, falsi, tratti, punti, ms, lento] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const diverse = new Map<string, number>();
  for (let k = 0; k < N; k++) {
    const d = f.da + rng() * (f.a - f.da);
    const t0 = performance.now();
    const r = g.genera(d, rng);
    const dt = performance.now() - t0;
    ms += dt;
    lento = Math.max(lento, dt);
    const id = `d${d.toFixed(2)} #${k}`;
    const v = corretta(r, f.min, f.max, id);
    const n = r.tratti.length;
    const dispari = v.flatMap((x, p) => (x.length % 2 ? [p] : []));
    if (f.da >= 2) controlla(dispari.length === 2, `${id}: senza due punti dispari`);
    if (!dispari.length) pari++;
    // Partenze buone: provate una per una, non dedotte dai dispari.
    const giuste = r.punti.flatMap((_, p) => (hierholzer(v, p).every((x, i, via) => i === 0 || v[via[i - 1]!]!.some((u) => u.a === x)) && g.verifica(r, hierholzer(v, p)) ? [p] : []));
    buone += giuste.length / r.punti.length;
    for (let i = 0; i < PROVE; i++) {
      if (aCaso(v, Math.floor(rng() * r.punti.length), n)) daCaso++;
      if (aCaso(v, giuste[Math.floor(rng() * giuste.length)]!, n)) daGiusto++;
    }
    const falsa = giuste.some((p) => primaMossaFalsa(v, p, n));
    if (falsa) trappole++;
    if (f.da === 5) controlla(falsa, `${id}: nessuna prima mossa falsa`);
    const b = bivi(v, r.via, n);
    falsi += b;
    if (f.da === 8) controlla(b >= 3, `${id}: solo ${b} bivi pericolosi`);
    const x = giocatori(v, n);
    caso += x.caso / N;
    daDispari += x.dispari / N;
    accorto += x.accorto / N;
    controlla(x.caso < 0.999, `${id}: non c'è modo di sbagliare`);
    const chi = impronta(r);
    diverse.set(chi, (diverse.get(chi) ?? 0) + 1);
    tratti += n;
    punti += r.punti.length;
  }
  riga([f.nome, (tratti / N).toFixed(1), (punti / N).toFixed(1), pc(pari / N), pc(buone / N), pc(daCaso / N / PROVE), pc(daGiusto / N / PROVE), pc(trappole / N), (falsi / N).toFixed(2), String(diverse.size), `${(ms / N).toFixed(1)}/${lento.toFixed(0)}`]);
  const ripetuta = Math.max(...diverse.values()) / N;
  trucchi.push(`  ${f.nome.padStart(5)} | a caso ${pc(caso)} | da un punto dispari ${pc(daDispari)} | senza vicoli ciechi ${pc(accorto)} | figura più ripetuta ${pc(ripetuta)}`);
  soglia(caso <= f.casoMax, `${f.nome}: a caso riesce nel ${pc(caso)}`);
  soglia(caso < casoPrima, `${f.nome}: a caso riesce quanto nella fascia prima`);
  casoPrima = caso;
  soglia(daDispari <= f.dispariMax, `${f.nome}: da un punto dispari il caso riesce nel ${pc(daDispari)}`);
  soglia(accorto <= f.accortoMax, `${f.nome}: evitare i vicoli ciechi riesce nel ${pc(accorto)}`);
  // Al debutto le figure possibili con 4–6 tratti sono poche: qualcuna torna più spesso.
  soglia(ripetuta <= (f.da === 0 ? 0.2 : 0.1), `${f.nome}: la stessa figura esce nel ${pc(ripetuta)}`);
  soglia(diverse.size >= f.diverseMin, `${f.nome}: solo ${diverse.size} figure diverse`);
  if (f.da >= 2) {
    soglia(buone / N <= 0.35, `${f.nome}: si parte bene a caso nel ${pc(buone / N)}`);
    soglia(daCaso / N / PROVE <= 0.2, `${f.nome}: andare a caso riesce nel ${pc(daCaso / N / PROVE)}`);
  }
  if (f.da >= 5) soglia(daGiusto / N / PROVE <= 0.6, `${f.nome}: dal punto giusto il caso riesce nel ${pc(daGiusto / N / PROVE)}`);
}

console.log('\nI trucchi (riuscita esatta di chi non ragiona):');
for (const t of trucchi) console.log(t);

// Fra una fascia e l'altra (d 1,5 · 4,5 · 7,5) e fuori scala: vale la fascia sotto.
for (const [d, i] of [[1.5, 0], [4.5, 1], [7.5, 2], [-1, 0], [12, 3]] as const) {
  for (let k = 0; k < 500; k++) corretta(g.genera(d, rng), FASCE[i]!.min, FASCE[i]!.max, `d${d} #${k}`);
}

console.log('\nEsempi di testo:');
for (const d of [0, 3, 6, 10]) {
  const r = g.genera(d, rng);
  console.log(`  d${d}: ${g.aiuti(r)[2]} ${g.soluzione(r)}`);
}

console.log(problemi === 0 ? '\n✓ Nessun problema.' : `\n✗ ${problemi} problemi.`);
process.exit(problemi === 0 ? 0 : 1);
