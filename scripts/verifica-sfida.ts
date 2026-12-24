/** node scripts/verifica-sfida.ts — usa le cartucce effettive, compreso Lampo misto. */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { difficoltaRound, sfidaDel } from '../src/profilo/sfida.ts';
import { quesitoNuovo, rngConSeme } from '../src/engine/caso.ts';
import type { ArcadeGame, PuzzleGame } from '../src/engine/cartuccia.ts';
import { PARTITA, ROMPICAPO, diffDopoRisposta, diffDopoRompicapo, diffIniziale } from '../src/engine/regole.ts';

type Cartuccia = ArcadeGame<unknown, unknown> | PuzzleGame<unknown, unknown>;

/** Un veterano perfetto e un nuovo giocatore che sbaglia e salta rompicapi. */
function partita(g: Cartuccia, seme: number, esperto: boolean): string[] {
  const rng = rngConSeme(seme);
  const visti = new Set<string>();
  const n = g.roundPerPartita ?? (g.mode === 'arcade' ? PARTITA.lunghezza : ROMPICAPO.roundPredefiniti);
  let d = diffIniziale(esperto ? 10 : 0);
  let precedente: unknown;
  const quesiti: string[] = [];
  for (let i = 0; i < n; i++) {
    d = difficoltaRound(seme, i, n, d);
    const round = quesitoNuovo(() => g.generate(d, rng, precedente), visti);
    if (g.id === 'misto' && precedente) {
      assert.notEqual((round as { gioco: string }).gioco, (precedente as { gioco: string }).gioco);
    }
    const tempo = g.mode === 'arcade' ? g.timeFor(round, d) : null;
    quesiti.push(JSON.stringify({ d, round, tempo }));
    precedente = round;
    d = g.mode === 'arcade'
      ? diffDopoRisposta(d, esperto || i > 1, esperto ? 1 : 0.1, undefined, PARTITA.round / n)
      : diffDopoRompicapo(d, esperto || i > 1, esperto, ROMPICAPO.roundPredefiniti / n);
  }
  return quesiti;
}

// Vite carica TSX, CSS e gli alias locali senza aprire porte o avviare un browser.
const vite = await createServer({
  server: { middlewareMode: true, ws: false, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  cacheDir: 'node_modules/.vite-sfida',
});
try {
  // Profilo isolato: la prova non può mai leggere o sovrascrivere quello di chi gioca.
  const memoria = new Map<string, string>();
  const localStorage = {
    getItem: (chiave: string) => memoria.get(chiave) ?? null,
    setItem: (chiave: string, valore: string) => memoria.set(chiave, valore),
    removeItem: (chiave: string) => memoria.delete(chiave),
  };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage, location: { search: '' } },
  });
  const { GIOCHI } = await vite.ssrLoadModule('/src/games/registro.tsx');
  const { useProfilo } = await vite.ssrLoadModule('/src/profilo/store.ts');
  const giochi = new Set<string>();
  let ieri: string | undefined;
  let controllati = 0;
  assert.equal(difficoltaRound(undefined, 2, 5, 7.5), 7.5, 'la palestra resta adattiva');
  assert.equal(difficoltaRound(0, 0, 5, 7.5), 1, 'anche zero è un seme valido');
  const random = Math.random;
  try {
    Math.random = () => { throw new Error('Un generatore ha ignorato il seme della sfida'); };
    for (let i = 0; i < 3653; i++) {
      const giorno = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
      const { gioco, seme } = sfidaDel(giorno);
      assert.notEqual(gioco, ieri, `ripetizione del ${giorno}`);
      ieri = gioco;
      if (i >= 365) continue;
      giochi.add(gioco);
      // Le voci del registro restituiscono l'elemento React del motore con la sua cartuccia.
      const g: Cartuccia = GIOCHI[gioco].Play({}).props.game;
      const giro = partita(g, seme, true);
      assert.deepEqual(partita(g, seme, false), giro, `${giorno} · ${gioco}`);
      controllati += giro.length;
    }
  } finally {
    Math.random = random;
  }
  assert.equal(giochi.size, 12);
  const sfida = '2026-12-22';
  const { gioco } = sfidaDel(sfida);
  const registra = useProfilo.getState().registraPartita;
  registra({ gioco, punteggio: 300, stelle: 2, bravuraDopo: 6 });
  const primo = { gioco, punteggio: 10, stelle: 0 };
  const a = registra({ ...primo, sfida, bravuraDopo: 1 });
  await useProfilo.persist.rehydrate();
  const b = registra({ gioco, sfida, punteggio: 999, stelle: 3, bravuraDopo: 10 });
  assert.deepEqual(a.primaSfida, primo);
  assert.deepEqual(b.primaSfida, primo);
  assert.equal(b.bravuraDopo, 6);
  const p = useProfilo.getState();
  assert.deepEqual(p.sfide[sfida], primo);
  assert.equal(p.stat.sfide, 1);
  assert.equal(p.bravura[gioco], 6);
  console.log(`Sfida · 3.653 giorni senza ripetizioni consecutive, ${giochi.size} giochi, ${controllati} quesiti uguali tra profili. Primo risultato e bravura conservati.`);
} finally {
  await vite.close();
}
