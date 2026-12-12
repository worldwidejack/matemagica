import assert from 'node:assert/strict';
import { applica, combina, iniziali, SEGNI, soluzioni, type Enigma, type Mossa, type Tessera } from '../src/due/strade.ts';
import { rngConSeme, type Rng } from '../src/engine/caso.ts';
import { opera, passiMinimi, type Op } from '../src/games/bersaglio/logica.ts';
import { libero, quotidiano, uguali, vie } from '../src/giro/doppio.ts';
import { prepara } from '../src/giro/partita.ts';

// Il periodo è primo con 3, così il calendario attraversa tutte le terne.
const PERIODO = 137;
const ORDINE = (x: number, y: number) => x - y;
const id = (e: Enigma) => [...e.numeri].sort(ORDINE).join(',');

// Generazione offline. Esplora anche tutte le espressioni che lasciano
// tessere inutilizzate. Basta UN percorso facile per scartare la meta.
type Candidato = Enigma & { tipi: string; costo: number };

function bersagli(numeri: number[], min: number, max: number): Candidato[] {
  const vietati = new Set(numeri);
  const mete = new Map<number, Set<string>>();
  function visita(pool: number[], segni: string) {
    for (const [i,a] of pool.entries()) for (const [j,b] of pool.entries()) {
      if (i === j) continue;
      for (const op of SEGNI) {
        if (j < i && (op === '+' || op === '×')) continue;
        const n = opera(a, op, b);
        if (n === null) continue;
        if (pool.length > 2) {
          vietati.add(n);
          visita([...pool.filter((_,k) => k !== i && k !== j), n], segni + op);
        } else if (n >= min && n <= max && !vietati.has(n)) {
          const via = segni + op;
          if (!/[+−]/.test(via) || !/[×÷]/.test(via)) {
            vietati.add(n);
            continue;
          }
          if (!mete.has(n)) mete.set(n, new Set());
          mete.get(n)!.add(numeri.length === 3 ? via : [...via].sort().join(''));
        }
      }
    }
  }
  visita(numeri, '');
  const buoni: Candidato[] = [];
  for (const [meta, strade] of mete) {
    if (vietati.has(meta) || strade.size < 2) continue;
    const tipi = [...strade].sort().join(',');
    const costo = Math.max(...numeri) + meta / 9 + (tipi.includes('÷') ? 4 : 0);
    buoni.push({ numeri, meta, tipi, costo });
  }
  return buoni;
}

function mescola<T>(v: T[], rng: Rng): T[] {
  const copia = [...v];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
  }
  return copia;
}

function catalogo(): number[][][] {
  const rng = rngConSeme(0x46d912);
  const terne: Candidato[] = [];
  for (let c = 4; c <= 60; c++) for (let b = 3; b < c; b++) for (let a = 2; a < b; a++) {
    if (a === 4 && b === 6 && c === 16) continue;
    // Un solo bersaglio per terna. Variare la meta non basta a farla sembrare nuova.
    const scelta = mescola(bersagli([a,b,c], 9, 144), rng)[0];
    if (scelta) terne.push(scelta);
  }
  terne.sort((x,y) => x.costo - y.costo);
  const ampiezza = Math.floor(terne.length / 3);
  assert(ampiezza > PERIODO);
  const gruppi = [0,1,2].map(d => terne.slice(ampiezza*d, ampiezza*(d+1)));
  const quartetti: Candidato[][] = [[],[],[]];
  for (let d = 5; d <= 17; d++) for (let c = 4; c < d; c++) {
    for (let b = 3; b < c; b++) for (let a = 2; a < b; a++) {
      const livello = d <= 11 ? 0 : d <= 13 ? 1 : 2;
      const possibili = bersagli([a,b,c,d], [12,25,40][livello]!, [60,99,150][livello]!);
      // Quattro tessere. All'inizio più combinazioni utili e niente divisioni
      // obbligate. Più avanti poche vie e più spazio per operazioni inverse.
      const adatti = possibili.filter(p => {
        const vie = p.tipi.split(',');
        if (livello === 0) return vie.length >= 3 && vie.some(v => !v.includes('÷'));
        if (livello === 1) return vie.length <= 4;
        return vie.length === 2;
      });
      const preferiti = adatti.filter(p => p.tipi.includes('÷'));
      const elenco = mescola(preferiti.length && rng() < livello / 3 ? preferiti : adatti, rng);
      // Due sottrazioni possono essere la stessa idea di una somma e una
      // sottrazione. Contiamo solo vie realmente diverse, anche nel primo gesto.
      const scelta = elenco.find(c => {
        const percorsi = [...vie(iniziali(c), c.meta)];
        if (livello === 0 && percorsi.length < 3) return false;
        if (livello === 2 && percorsi.length !== 2) return false;
        return new Set(percorsi.map(([m]) => [m!.i,m!.j].sort().join())).size >= 2;
      });
      if (scelta) quartetti[livello]!.push(scelta);
    }
  }
  gruppi.push(...quartetti);
  // Ogni riga è una fascia. Evitiamo lo stesso obiettivo anche cambiando
  // difficoltà o ricominciando il ciclo. Mescoliamo anche l'ordine dei tasti.
  const matrice: Candidato[][] = [];
  for (const gruppo of gruppi) {
    const disponibili = mescola(gruppo, rng);
    const fila: Candidato[] = [];
    matrice.push(fila);
    for (let i = 0; i < PERIODO; i++) {
      const vietati = new Set<number>(i < 2 ? [40] : []);
      for (const v of matrice) for (let k = -1; k <= 1; k++) {
        const c = v[(i+k+PERIODO) % PERIODO];
        if (c) vietati.add(c.meta);
      }
      const serve = (c: Candidato) => !vietati.has(c.meta);
      let j = disponibili.findIndex(c => serve(c) && c.tipi !== fila.at(-1)?.tipi);
      if (j === -1) j = disponibili.findIndex(serve);
      assert(j >= 0, 'Scelte insufficienti nella fascia ' + matrice.length + ', colonna ' + i);
      fila.push(disponibili.splice(j, 1)[0]!);
    }
  }
  return matrice.map(v => v.map(c => {
    const numeri = mescola(c.numeri, rng);
    // L'ordine della ricerca degli indizi dipende dall'ordine delle tessere.
    // Verifichiamo che siano possibili due primi conti distinti anche lì.
    const strade = [...vie(iniziali({ ...c, numeri }), c.meta)];
    const inizi = new Set(strade.map(([m]) => m!.esito.chiave));
    return [...(inizi.size > 1 ? numeri : c.numeri), c.meta];
  }));
}

if (process.argv.includes('--catalogo')) {
  const righe = catalogo().map(serie => {
    const blocchi = [];
    for (let i = 0; i < serie.length; i += 7) {
      blocchi.push('    ' + serie.slice(i, i + 7).map(r => JSON.stringify(r)).join(', ') + ',');
    }
    return '  [\n' + blocchi.join('\n') + '\n  ],';
  });
  console.log('const CATALOGO: number[][][] = [\n' + righe.join('\n') + '\n];');
  process.exit(0);
}

// Secondo controllo delle identità, indipendente dal parser delle chiavi.
// Rigioca la stessa espressione su lettere con valori di prova, con frazioni
// esatte. Cambiare l'ordine o le parentesi di una somma non cambia la firma.
function provaAlgebrica(mosse: Mossa[], valori: number[]): string {
  let pool: [number, number][] = valori.slice(0, mosse.length + 1).map(n => [n,1]);
  for (const { i, j, op } of mosse) {
    const [a,b] = pool[i]!;
    const [c,d] = pool[j]!;
    switch (op) {
      case '+': pool[j] = [a*d+c*b, b*d]; break;
      case '−': pool[j] = [a*d-c*b, b*d]; break;
      case '×': pool[j] = [a*c, b*d]; break;
      case '÷': pool[j] = [a*d, b*c]; break;
    }
    pool.splice(i, 1);
  }
  const [a,b] = pool[0]!;
  assert(b && Number.isSafeInteger(a) && Number.isSafeInteger(b));
  const mcd = (x: number, y: number): number => y === 0 ? Math.abs(x) : mcd(y, x % y);
  const k = mcd(a,b) * Math.sign(b);
  return (a/k) + '/' + (b/k);
}

const numero = (n: number) => iniziali({ numeri: [n], meta: 0 })[0]!;
function fai(a: Tessera|number, op: Op, b: Tessera|number): Tessera {
  const tessera = combina(typeof a === 'number' ? numero(a) : a, op, typeof b === 'number' ? numero(b) : b);
  assert(tessera);
  return tessera;
}
assert(uguali(fai(9,'−',fai(5,'−',2)), fai(fai(9,'+',2),'−',5)));
assert(uguali(fai(8,'+',fai(7,'−',5)), fai(fai(7,'+',8),'−',5)));
assert(uguali(fai(60,'÷',fai(10,'÷',2)), fai(fai(2,'×',60),'÷',10)));
assert(uguali(fai(fai(60,'÷',2),'÷',5), fai(60,'÷',fai(5,'×',2))));
assert(uguali(fai(fai(14,'−',6),'×',fai(20,'÷',5)), fai(fai(fai(14,'−',6),'×',20),'÷',5)));
assert(!uguali(fai(fai(16,'−',6),'×',4), fai(16,'+',fai(4,'×',6))));
assert(!uguali(fai(fai(6,'×',4),'+',16), fai(fai(6,'+',4),'×',16)));

let provate = 0;
const tempi: number[] = [];
function verifica(e: Enigma): number {
  const { numeri, meta } = e;
  const t = iniziali(e);
  assert(numeri.every(n => Number.isInteger(n) && n > 1 && n <= 60));
  assert.equal(new Set(numeri).size, numeri.length);
  assert(Number.isInteger(meta) && meta >= 9 && meta <= 150);
  assert.equal(passiMinimi(numeri, meta), numeri.length - 1);
  const inizio = performance.now();
  const distinte = [...vie(t, meta)];
  tempi.push(performance.now() - inizio);
  assert(distinte.length >= 2, JSON.stringify(e));
  assert(new Set(distinte.map(([m]) => m!.esito.chiave)).size >= 2, JSON.stringify(e));
  const soluzioniVere = new Map<string, Tessera>();
  for (const mosse of soluzioni(t, meta)) {
    provate++;
    assert(mosse.some(m => m.op === '+' || m.op === '−'));
    assert(mosse.some(m => m.op === '×' || m.op === '÷'));
    const esito = mosse.reduce(applica,t)[0]!;
    assert.equal(esito.n, meta);
    const firma = provaAlgebrica(mosse, [41,193,113,347]) + ',' + provaAlgebrica(mosse, [53,71,271,17]);
    for (const [k,v] of soluzioniVere) assert.equal(uguali(v,esito), k === firma, esito.testo);
    soluzioniVere.set(firma, esito);
  }
  assert.equal(distinte.length, soluzioniVere.size);
  for (const mosse of distinte) {
    const prima = mosse.at(-1)!.esito;
    const altre = [...vie(t, meta, prima)];
    assert.equal(altre.length, distinte.length - 1);
    assert(altre.every(v => !uguali(v.at(-1)!.esito, prima)));
    // Gli indizi nel secondo tentativo devono funzionare anche da una
    // posizione intermedia, senza riportarci alla soluzione già scoperta.
    const seconda = altre[0]!;
    let pool = t;
    for (const m of seconda.slice(0,-1)) {
      pool = applica(pool, m);
      const seguito = vie(pool, meta, prima).next().value;
      assert(seguito);
      const fine = seguito.reduce(applica,pool)[0]!;
      assert.equal(fine.n, meta);
      assert(!uguali(fine, prima));
    }
  }
  return distinte.length;
}

const primo = libero(0,0);
assert.deepEqual(primo, { numeri: [4,5,10], meta: 30 });
assert.equal(verifica(primo),2);
const tutte = new Set([id(primo)]);
const terne = new Set<string>();
const medie: string[] = [];
for (let d = 0; d < 6; d++) {
  let tot = 0;
  let nVie = 0;
  for (let f = 1; f <= PERIODO; f++) {
    const e = libero(f,d);
    assert.deepEqual(e, libero(f,d));
    assert.deepEqual(e, libero(f+PERIODO,d));
    assert.equal(e.numeri.length, d < 3 ? 3 : 4);
    assert(!tutte.has(id(e)));
    tutte.add(id(e));
    if (d < 3) terne.add(JSON.stringify(e));
    for (let prossima = 0; prossima < 6; prossima++) {
      assert.notEqual(e.meta, libero(f-1,prossima).meta);
      assert.notEqual(e.meta, libero(f+1,prossima).meta);
    }
    nVie += verifica(e);
    tot += Math.max(...e.numeri);
  }
  medie.push('d' + d + ' ' + (tot/PERIODO).toFixed(1) + ' / ' + (nVie/PERIODO).toFixed(2));
}

// Copriamo l'intero calendario e il 29 febbraio con un ciclo consecutivo.
const calendario = new Set<string>();
const ricette = [new Map<string, number>(), new Map<string, number>()];
function misuraRicette(e: Enigma, frequenze: Map<string, number>) {
  for (const [prima, seconda] of soluzioni(iniziali(e), e.meta)) {
    // Con tre tessere, indici e segni definiscono una ricetta fissa.
    const k = [prima!.i, prima!.op, prima!.j, seconda!.i, seconda!.op].join(' ');
    frequenze.set(k, 1 + (frequenze.get(k) ?? 0));
  }
}
const giorno = (i: number) => new Date(Date.UTC(2027, 0, 15 + i)).toISOString().slice(0,10);
for (let i = 0; i < PERIODO*3; i++) {
  const e = quotidiano(giorno(i));
  assert.deepEqual(e, quotidiano(giorno(i+PERIODO*3)));
  assert.notEqual(e.meta, quotidiano(giorno(i+1)).meta);
  assert(terne.has(JSON.stringify(e)));
  calendario.add(id(e));
  misuraRicette(e, ricette[0]!);
  misuraRicette({ ...e, numeri: [...e.numeri].sort(ORDINE) }, ricette[1]!);
}
assert.equal(calendario.size, PERIODO*3);
for (const data of ['0001-01-01','1969-12-31','1970-01-01','2000-02-29','9999-12-31']) {
  assert(terne.has(JSON.stringify(quotidiano(data))));
}
for (const data of ['','2026-02-29','1900-02-29','2026-09-31','2026-1-2','oggi']) {
  assert.throws(() => quotidiano(data), RangeError);
}
for (const n of [-1,0,NaN,Infinity,Number.MAX_SAFE_INTEGER+1]) assert.deepEqual(libero(n,3),primo);
assert.deepEqual(libero(1,8),libero(1,5));
assert.deepEqual(libero(1,-8),libero(1,0));
assert.deepEqual(libero(1,NaN),libero(1,0));
assert(tutte.has(id(libero(Number.MAX_SAFE_INTEGER,4.7))));
primo.numeri[0] = 0;
assert.equal(libero(0,0).numeri[0],4);
tempi.sort(ORDINE);
console.log('Doppio centro ·', tutte.size, 'tavole,', provate, 'soluzioni rigiocate,', calendario.size, 'giorni distinti.');
console.log('Tessera massima / vie distinte in media ·', medie.join(' · '));
console.log('Ricerca completa su Node · p95', tempi[Math.floor(tempi.length*.95)]!.toFixed(2), 'ms.');

const migliori = ricette.map(r => Math.max(...r.values()));
assert(migliori[0]! < calendario.size / 4);
assert(migliori[1]! < calendario.size / 3);
console.log('Miglior ricetta fissa su', calendario.size, 'terne · per posizione', migliori[0], '· per grandezza', migliori[1]);

// Confronto facoltativo con la logica del Giro precedente al Doppio centro.
if (process.argv.includes('--confronto')) {
  for (let d = 0; d < 6; d++) {
    let apparenti = 0, reali = 0;
    for (let fatti = 1; fatti <= 400; fatti++) {
      const e = prepara({ fatti, difficolta: d });
      const t = iniziali(e);
      const chiavi = new Set([...soluzioni(t, e.meta)].map(v => v.at(-1)!.esito.chiave));
      if (chiavi.size >= 2) apparenti++;
      if ([...vie(t, e.meta)].length >= 2) reali++;
    }
    console.log('Giro d' + d, '· su 400 tavole', apparenti, 'doppie apparenti e', reali, 'vere.');
  }
}
