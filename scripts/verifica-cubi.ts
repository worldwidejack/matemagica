/**
 * Verifica di «Quanti cubi?»: 20.000 quesiti per fascia di difficoltà (anche non intera).
 * Ricalcola da zero totale, scalinata e cubi visibili, ridisegna ogni pila col metodo del
 * pittore e la confronta con le facce del gioco; misura i trucchi (la regola di papà).
 *
 *   node scripts/verifica-cubi.ts
 */
import { rngConSeme } from '../src/engine/caso.ts';
import * as g from '../src/games/cubi/logica.ts';

const rng = rngConSeme(24);
const N = 20000;
let problemi = 0;

function controlla(cond: boolean, msg: string) {
  if (!cond) {
    problemi++;
    if (problemi < 15) console.log('  ✗ ' + msg);
  }
}

/** I due triangoli della griglia isometrica coperti da una faccia (tagliata sulla diagonale corta). */
function triangoli(f: g.Faccia): string[] {
  const [a, b, c, d] = f.nodi;
  const chiave = (...n: g.Nodo[]) => `${n.reduce((s, k) => s + k[0], 0)},${n.reduce((s, k) => s + k[1], 0)}`;
  return [chiave(a, b, d), chiave(b, c, d)];
}

/**
 * Il pittore: TUTTI i cubi con tutte e tre le facce, dal più lontano al più vicino.
 * Su ogni triangolo resta l'ultima faccia dipinta: è quello che si vede davvero.
 */
function dipingi(p: g.Pila): Map<string, string> {
  const cubi = p.flatMap((fila, x) => fila.flatMap((h, y) => Array.from({ length: h }, (_, z) => ({ x, y, z }))));
  cubi.sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z));
  const tela = new Map<string, string>();
  for (const { x, y, z } of cubi) {
    for (const lato of ['sopra', 'destra', 'sinistra'] as const) {
      for (const t of triangoli(g.faccia(x, y, z, lato))) tela.set(t, `${x},${y},${z},${lato}`);
    }
  }
  return tela;
}

/**
 * La «tabella imparata»: chi non guarda la pila ma ha visto metà dei quesiti e ricorda, per
 * ogni chiave, dov'era di solito la giusta. Restituisce quanto indovina sull'altra metà.
 */
function tabella(quesiti: g.RoundCubi[], chiave: (r: g.RoundCubi) => string): number {
  const meta = Math.floor(quesiti.length / 2);
  const viste = new Map<string, [number, number, number]>();
  for (const r of quesiti.slice(0, meta)) {
    const c = viste.get(chiave(r)) ?? [0, 0, 0];
    const i = r.opzioni.indexOf(r.totale);
    c[i] = (c[i] ?? 0) + 1;
    viste.set(chiave(r), c);
  }
  const prova = quesiti.slice(meta);
  const giuste = prova.filter((r) => {
    const c = viste.get(chiave(r)) ?? [0, 1, 0];
    return r.opzioni[c.indexOf(Math.max(...c))] === r.totale;
  });
  return giuste.length / prova.length;
}
const scarti = (r: g.RoundCubi) => r.opzioni.slice(1).map((o, i) => o - (r.opzioni[i] ?? 0)).join(' ');

const FASCE = [
  { nome: '0–1', da: 0, a: 2, min: 3, max: 7, alto: 2 },
  { nome: '2–4', da: 2, a: 5, min: 7, max: 14, alto: 3 },
  { nome: '5–7', da: 5, a: 8, min: 12, max: 22, alto: 4 },
  { nome: '8–10', da: 8, a: 10, min: 18, max: 36, alto: 4 },
];

const pc = (x: number) => `${(x * 100).toFixed(1)}%`.padStart(6);
const righe: string[] = [];
const righeRisposte: string[] = [];
const soglie: [boolean, string][] = [];
const larghezze: number[] = [];

for (const f of FASCE) {
  const rango = [0, 0, 0];
  const pile = new Set<string>();
  let vedo = 0;
  let nascosti = 0;
  let esca = 0;
  let subitoDopo = 0;
  let somma = 0;
  let esche = 0;
  let largo = 0;
  const quesiti: g.RoundCubi[] = [];
  let precedente: g.RoundCubi | undefined;
  for (let k = 0; k < N; k++) {
    const d = f.da + rng() * (f.a - f.da);
    const r = g.genera(d, rng, precedente);
    const p = r.altezze;
    const chiave = JSON.stringify(p);
    const id = `d${d.toFixed(2)} ${chiave} [${r.opzioni.join(' ')}]`;

    // Correttezza.
    let totale = 0;
    for (const fila of p) for (const h of fila) totale += h;
    controlla(totale === r.totale, `${id}: totale sbagliato`);
    controlla(totale >= f.min && totale <= f.max, `${id}: totale ${totale} fuori fascia`);
    controlla(r.opzioni.length === 3 && new Set(r.opzioni).size === 3, `${id}: opzioni non distinte`);
    controlla(r.opzioni.every((o, i) => Number.isInteger(o) && o > 0 && (i === 0 || o > (r.opzioni[i - 1] ?? 0))), `${id}: opzioni non positive o non in ordine`);
    controlla(r.opzioni.filter((o) => o === totale).length === 1, `${id}: la giusta non è una sola`);
    p.forEach((fila, x) => fila.forEach((h, y) => {
      controlla(Number.isInteger(h) && h >= 0 && h <= f.alto, `${id}: altezza ${h}`);
      controlla((p[x + 1]?.[y] ?? 0) <= h && (fila[y + 1] ?? 0) <= h, `${id}: non è a scalinata`);
    }));
    controlla(precedente === undefined || JSON.stringify(precedente.altezze) !== chiave, `${id}: stessa pila due volte`);
    const ms = g.tempo(r);
    controlla(ms >= 7000 && ms <= 19000, `${id}: tempo ${ms}`);

    // Il disegno: le facce del gioco sono esattamente quelle che restano al pittore.
    const tela = dipingi(p);
    const facce = g.facceVisibili(p);
    controlla(facce.length * 2 === tela.size, `${id}: facce mancanti o sovrapposte`);
    controlla(facce.every((q) => triangoli(q).every((t) => tela.get(t) === `${q.x},${q.y},${q.z},${q.lato}`)), `${id}: faccia sbagliata in vista`);
    const visibili = new Set([...tela.values()].map((v) => v.slice(0, v.lastIndexOf(',')))).size;
    controlla(visibili === r.visibili, `${id}: visibili ${r.visibili}, dal disegno ${visibili}`);

    // I trucchi.
    const i = r.opzioni.indexOf(totale);
    rango[i] = (rango[i] ?? 0) + 1;
    const vicina = r.opzioni.reduce((m, o) => (Math.abs(o - visibili) < Math.abs(m - visibili) ? o : m));
    if (vicina === totale) vedo++;
    if (visibili < totale) {
      nascosti++;
      if (r.opzioni.includes(visibili)) esca++;
    }
    if ((r.opzioni.find((o) => o > visibili) ?? visibili) === totale) subitoDopo++;
    somma += totale;
    const errori = g.erroriPlausibili(p);
    esche += r.opzioni.filter((o) => o !== totale && errori.has(o)).length;
    largo += ((r.opzioni[2] ?? 0) - (r.opzioni[0] ?? 0)) / 2 / totale;
    quesiti.push(r);
    pile.add(chiave);
    precedente = r;
  }
  const [basso = 0, mezzo = 0, alto = 0] = rango.map((x) => x / N);
  const quotaEsca = nascosti ? esca / nascosti : 0;
  righe.push(`  ${f.nome.padEnd(5)} | ${(somma / N).toFixed(1).padStart(6)} | ${pc(nascosti / N)} | ${pc(quotaEsca)} | ${pc(vedo / N)} | ${pc(basso)} | ${pc(mezzo)} | ${pc(alto)} | ${pc(subitoDopo / N)} | ${String(pile.size).padStart(5)}`);
  const soloScarti = tabella(quesiti, scarti);
  const scartiEMinima = tabella(quesiti, (r) => `${scarti(r)}|${r.opzioni[0]}`);
  const coiVisibili = tabella(quesiti, (r) => `${scarti(r)}|${(r.opzioni[0] ?? 0) - r.visibili}`);
  const plausibili = esche / (2 * N);
  righeRisposte.push(`  ${f.nome.padEnd(5)} | ${pc(soloScarti)} | ${pc(scartiEMinima)} | ${pc(coiVisibili)} | ${pc(plausibili)} | ${pc(largo / N)}`);
  larghezze.push(largo / N);
  for (const [nome, q] of [['la più piccola', basso], ['quella in mezzo', mezzo], ['la più grande', alto]] as const) {
    soglie.push([q >= 0.29 && q <= 0.38, `${f.nome}: «${nome}» è la giusta fuori dal 29–38%`]);
  }
  if (f.da >= 2) {
    // Se la giusta è la più piccola è anche la più vicina ai visibili: un terzo è il minimo.
    soglie.push([vedo / N <= 0.38, `${f.nome}: «conto quelli che vedo» oltre il 38%`]);
    soglie.push([subitoDopo / N <= 0.45, `${f.nome}: «la prima sopra i visibili» oltre il 45%`]);
    soglie.push([soloScarti <= 0.42, `${f.nome}: tabella sugli scarti oltre il 42%`]);
    soglie.push([scartiEMinima <= 0.42, `${f.nome}: tabella su scarti e minima oltre il 42%`]);
    soglie.push([plausibili >= 0.8, `${f.nome}: esche plausibili in meno dell'80%`]);
    soglie.push([nascosti / N >= 0.9, `${f.nome}: cubi nascosti in meno del 90%`]);
    // Salendo i nascosti sono tanti e le risposte vicine: i visibili restano sotto tutte e tre.
    if (f.da < 5) soglie.push([quotaEsca >= 0.2, `${f.nome}: i visibili fra le risposte in meno del 20%`]);
    soglie.push([pile.size >= 200, `${f.nome}: solo ${pile.size} pile diverse`]);
  }
}

console.log(`\nQuanti cubi?: ${N} quesiti per fascia`);
console.log('\n  fascia | totale | nascosti | esca visibili | «conto quelli che vedo» | la più piccola | in mezzo | la più grande | «la prima sopra i visibili» | pile diverse');
for (const r of righe) console.log(r);
console.log('\n  fascia | tabella: scarti | scarti + minima | scarti + visibili (solo misura) | esche plausibili | scarto medio sul totale');
for (const r of righeRisposte) console.log(r);
soglie.push([larghezze.every((l, i) => i === 0 || l < (larghezze[i - 1] ?? 0)), 'le risposte non si stringono salendo di difficoltà']);
for (const [ok, msg] of soglie) {
  if (!ok) {
    problemi++;
    console.log('  ✗ soglia: ' + msg);
  }
}

console.log(problemi === 0 ? '\n✓ Nessun problema.' : `\n✗ ${problemi} problemi.`);
process.exit(problemi === 0 ? 0 : 1);
