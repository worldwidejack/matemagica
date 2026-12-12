import { riprendi } from '@/giro/sosta';
import { useEffect, useRef, useState } from 'react';
import { accordo, suona, vibra } from '@/audio/sfx';
import { applica, combina, SEGNI, type Tessera } from '@/due/strade';
import { uguali, vie } from '@/giro/doppio';
import { giornoLocale, giornoMeno } from '@/profilo/progressione';
import { useProfilo } from '@/profilo/store';
import { condividiTesto, indirizzo } from '@/ui/condividi';
import { Icona } from '@/ui/kit';
import { Suoni } from '@/ui/Suoni';
import type { Navigazione, Pagina } from '@/navigazione';
import { Osservatorio, type Umore } from './Osservatorio';
import { Segno, nomi } from './Segni';
import { carica, prossima, riproduci, salva, CHIAVE_DOPPIO, type Partita } from './salvataggi';

const dataBreve = (data: string) =>
  new Date(data + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
const adesso = () => giornoLocale(new Date());

function Testata({ apri, titolo = 'Matemagica' }: { apri: () => void; titolo?: string }) {
  return (
    <header className="nt-header">
      <button aria-label="Indietro" onClick={apri}>
        <Icona nome="indietro" />
      </button>
      <h1 className="vi-logo">{titolo}</h1>
      <Suoni />
    </header>
  );
}
export function Menu({ nav }: { nav: Navigazione }) {
  const progresso = useProfilo((p) => p.giro);
  const giro = riprendi(progresso);
  const oggi = adesso();
  const gioco = carica(oggi);
  const libero = carica();
  function vai(p: Pagina) {
    suona('tap');
    if (p.tipo === 'mappa') nav.inizio();
    else nav.sostituisci(p);
  }
  const scelte: [Pagina, string, string, () => React.ReactNode][] = [
    [{ tipo: 'oggi' }, 'Doppio centro', 'Oggi · Due modi per fare ' + gioco.g.meta, () => <Icona nome="luna" />],
    [
      { tipo: 'libero' },
      'Gioco libero',
      'Partita ' + libero.numero + ' · ' + libero.g.numeri.length + ' numeri',
      () => <Segno nome="infinito" />,
    ],
    [
      { tipo: 'giro' },
      'Giro sulla bilancia',
      giro.bis
        ? 'Riprendi il bis · Giro ' + (giro.progresso.fatti + 1)
        : giro.scelte.length
          ? 'Riprendi il giro ' + (giro.progresso.fatti + 1)
          : 'Due confronti e un bersaglio',
      () => <Segno nome="bilancia" />,
    ],
    [{ tipo: 'due' }, 'In due', 'Un telefono, due soluzioni', () => <Icona nome="persona" />],
    [
      { tipo: 'scheda', scheda: 'palestra' },
      'Sala giochi',
      'Tutti i rompicapi e i giochi a tempo',
      () => <Icona nome="fulmine" />,
    ],
    [{ tipo: 'mappa' }, 'Viaggio', 'Un percorso tra numeri e storie', () => <Icona nome="mappa" />],
    [
      { tipo: 'concerto', avvio: 'mappa' },
      'Concerto della luna',
      'Quattro giochi tra musica e geometria',
      () => <Icona nome="stella" />,
    ],
    [
      { tipo: 'scheda', scheda: 'profilo' },
      'Profilo e impostazioni',
      'Progressi, suoni e vibrazione',
      () => <Icona nome="persona" />,
    ],
  ];
  return (
    <main className="nt-mondo">
      <div className="nt-menu">
        <Testata apri={nav.chiudi} titolo="Modalità" />
        <section className="nt-settimana" aria-label="Rompicapi degli ultimi sette giorni">
          <h2>Doppio centro · Archivio</h2>
          <div>
            {Array.from({ length: 7 }, (_, i) => {
              const data = giornoMeno(oggi, 6 - i);
              const sfida = i === 6 ? gioco : carica(data);
              const quante = sfida.partita.vie.length;
              const nome = i === 6 ? 'Oggi' : dataBreve(data);
              return (
                <button
                  key={data}
                  onClick={() => vai(i === 6 ? { tipo: 'oggi' } : { tipo: 'oggi', data })}
                  aria-label={nome + ', bersaglio ' + sfida.g.meta + ', ' + quante + ' su due'}
                  aria-current={i === 6 ? 'date' : undefined}
                >
                  <span>{i === 6 ? 'Oggi' : Number(data.slice(8))}</span>
                  <span className="nt-fari" aria-hidden>
                    <i data-accesa={quante > 0} />
                    <i data-accesa={quante === 2} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        <nav aria-label="Giochi e impostazioni">
          {scelte.map(([pagina, titolo, sotto, icona]) => (
            <button key={titolo} onClick={() => vai(pagina)}>
              {icona()}
              <span>
                <strong>{titolo}</strong>
                <small>{sotto}</small>
              </span>
              <Icona nome="freccia" />
            </button>
          ))}
        </nav>
      </div>
    </main>
  );
}

function Regole({ chiudi }: { chiudi: () => void }) {
  const finestra = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = finestra.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="nt-istruzioni"
      ref={finestra}
      aria-labelledby="titolo-regole"
      onCancel={chiudi}
      onClick={(e) => {
        if (e.target === e.currentTarget) chiudi();
      }}
    >
      <div>
        <h2 id="titolo-regole">Doppio centro</h2>
        <p>Raggiungi il numero sulla luna usando ogni tessera una volta.</p>
        <div className="nt-esempio" role="img" aria-label="Esempio. Nove meno due diventa sette">
          <b>9</b>
          <Segno nome="−" />
          <b>2</b>
          <Icona nome="freccia" />
          <b>7</b>
        </div>
        <p>Tocca un numero, un segno e un altro numero. Il risultato diventa una nuova tessera.</p>
        <p>Usa solo numeri interi positivi. Puoi dividere senza resto per un numero maggiore di uno.</p>
        <p>Hai fatto centro? Prova con un altro calcolo. Scambiare i fattori o gli addendi vale una volta sola.</p>
        <button onClick={chiudi} className="nt-principale">
          Ho capito
        </button>
      </div>
    </dialog>
  );
}

type Commento = { titolo: string; sotto: string; umore: Umore; fase?: number };
const deduci = (t: Tessera[], meta: number, esclusa?: Tessera, fase = 1): Commento => {
  const via = vie(t, meta, esclusa).next().value;
  if (!via && esclusa && !vie(t, meta).next().done)
    return {
      titolo: 'È la strada di prima',
      sotto: 'Annulla l’ultimo conto e prova un’altra idea.',
      umore: 'dubbio',
    };
  if (!via)
    return {
      titolo: 'Da qui non si arriva a ' + meta,
      sotto: 'Annulla l’ultimo conto e cambia strada.',
      umore: 'dubbio',
    };
  const m = via[0]!;
  if (fase === 1 && via.length > 1) {
    const primaDellaFine = via.slice(0, -1).reduce(applica, t);
    const ultimo = via.at(-1)!;
    const sx = primaDellaFine[ultimo.i]!,
      dx = primaDellaFine[ultimo.j]!;
    return {
      titolo: meta + ' = ' + sx.n + ' ' + ultimo.op + ' ' + dx.n,
      sotto:
        !t.includes(sx) && !t.includes(dx)
          ? 'Prova a costruire questi due numeri.'
          : 'Come puoi ottenere ' + (t.includes(sx) ? dx.n : sx.n) + '?',
      umore: 'aiuto',
      fase,
    };
  }
  return {
    titolo: 'Prova ' + t[m.i]!.n + ' ' + m.op + ' ' + t[m.j]!.n,
    sotto: via.length > 1 ? 'Usa il risultato per il prossimo conto.' : 'È l’ultimo passo.',
    umore: 'aiuto',
    fase: 2,
  };
};

function Condivisione({ data, meta, numeri }: { data: string; meta: number; numeri: number[] }) {
  const [esito, dillo] = useState('');
  const link = indirizzo() + '/gioca?data=' + data;
  async function sfida() {
    const msg =
      'Matemagica · ' +
      dataBreve(data) +
      '\nRiesci a fare ' +
      meta +
      ' in due modi con ' +
      numeri.join(', ') +
      '?\n' +
      link;
    const risposta = await condividiTesto(msg);
    dillo(risposta === 'copiato' ? 'Invito copiato' : risposta === 'errore' ? 'manuale' : '');
  }
  if (esito === 'manuale')
    return (
      <label className="nt-copia">
        Copia l’invito
        <input
          aria-label="Link alla partita"
          value={link}
          readOnly
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      </label>
    );
  return (
    <button className="nt-testo" onClick={sfida}>
      <Segno nome="invito" />
      <span aria-live="polite">{esito || 'Sfida un amico'}</span>
    </button>
  );
}

export function DoppioCentro({ nav, data, libero }: { nav: Navigazione; data?: string; libero: boolean }) {
  const [oggi, cambiaData] = useState(adesso);
  const [sessione, imposta] = useState(() => carica(libero ? undefined : (data ?? oggi)));
  const { g, partita: p, numero } = sessione;
  const { tessere, conto } = riproduci(g, p.mosse);
  const soluzioni = p.vie.map((v) => riproduci(g, v).tessere[0]!);
  const [nota, commenta] = useState<Commento>();
  const [regole, mostra] = useState(!!history.state?.regole);
  const palco = useRef<HTMLDivElement>(null);
  const daTastiera = useRef(false);
  function fuoco(selettore: string) {
    if (daTastiera.current)
      requestAnimationFrame(() => palco.current?.querySelector<HTMLButtonElement>(selettore)?.focus());
  }
  useEffect(() => {
    function dialogo() {
      mostra(!!history.state?.regole);
      if (!history.state?.regole)
        requestAnimationFrame(() =>
          palco.current
            ?.querySelector<HTMLButtonElement>('.nt-comandi button:nth-child(2)')
            ?.focus({ preventScroll: true }),
        );
    }
    window.addEventListener('popstate', dialogo);
    return () => window.removeEventListener('popstate', dialogo);
  }, []);
  function istruzioni() {
    history.pushState({ ...history.state, regole: true }, '');
    mostra(true);
  }
  const finita = soluzioni.length > 0 && !p.bis;
  const doppio = soluzioni.length === 2;
  const [festeggia, festa] = useState(false);
  const scelta = p.indice !== undefined ? tessere[p.indice] : undefined;
  const bis = p.bis ? soluzioni[0] : undefined;
  const ospite = p.coppia === 'ospite';
  const stessa = p.coppia === 'stessa';
  const ieri = sessione.data && sessione.data !== oggi;
  const campo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function altreSchede(e: StorageEvent) {
      if (e.key !== CHIAVE_DOPPIO) return;
      imposta(carica(sessione.data));
      commenta(undefined);
      festa(false);
    }
    window.addEventListener('storage', altreSchede);
    return () => window.removeEventListener('storage', altreSchede);
  }, [sessione.data]);

  // Nessun cambio del tavolo sotto le dita a mezzanotte.
  useEffect(() => {
    const rivedi = () => {
      const nuova = adesso();
      if (nuova !== oggi && !data && !libero && !p.mosse.length && !p.bis && p.indice === undefined) {
        imposta(carica(nuova));
        commenta(undefined);
        festa(false);
      }
      cambiaData(nuova);
    };
    document.addEventListener('visibilitychange', rivedi);
    const timer = setInterval(rivedi, 30000);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', rivedi);
    };
  }, [oggi, data, libero, p]);
  function aggiorna(patch: Partial<Partita>, messaggio?: Commento) {
    const partita = { ...p, ...patch };
    if (!salva(sessione.data, partita, numero, p.vie.length)) {
      imposta(carica(sessione.data));
      commenta(undefined);
      festa(false);
      return false;
    }
    imposta({ ...sessione, partita });
    commenta(messaggio);
    return true;
  }
  const pulito = { indice: undefined, segno: undefined };
  function errore(titolo: string, sotto: string, nuovo: Partial<Partita> = pulito) {
    accordo('dubbio');
    vibra(30);
    fuoco('.nt-tessere button');
    aggiorna({ ...nuovo, errori: p.errori + 1 }, { titolo, sotto, umore: 'dubbio' });
  }
  function tocca(i: number) {
    if (finita) return;
    if (i === p.indice) {
      aggiorna(pulito);
      suona('tap');
      return;
    }
    if (!scelta || p.indice === undefined || !p.segno) {
      accordo('tessera', i);
      vibra(8);
      fuoco('.nt-operatori button');
      aggiorna(
        { indice: i },
        scelta
          ? { titolo: tessere[i]!.n + ' …', sotto: 'Prima scegli un segno, poi un altro numero.', umore: 'pensa' }
          : undefined,
      );
      return;
    }
    const b = tessere[i]!;
    const esito = combina(scelta, p.segno, b);
    if (!esito) {
      const motivo =
        p.segno === '−'
          ? 'Il risultato deve essere positivo.'
          : b.n === 1
            ? 'Dividi per un numero maggiore di 1.'
            : 'Serve una divisione senza resto.';
      errore(scelta.n + ' ' + p.segno + ' ' + b.n, motivo, { segno: undefined });
      return;
    }
    const mosse = [...p.mosse, { i: p.indice, j: i, op: p.segno }];
    if (tessere.length === 2) {
      if (esito.n !== g.meta) {
        const possibile = !vie(tessere, g.meta, ospite ? undefined : bis).next().done;
        errore(
          scelta.n + ' ' + p.segno + ' ' + b.n + ' = ' + esito.n,
          possibile ? 'Prova un’altra operazione.' : 'Annulla il conto precedente per cambiare strada.',
        );
      } else if (bis && uguali(bis, esito)) {
        if (ospite) {
          aggiorna({ ...pulito, mosse: [], bis: false, coppia: 'stessa' });
          fuoco('.nt-principale');
          accordo('centro');
          return;
        }
        errore('È lo stesso calcolo.', 'Riprova dall’inizio con un’altra idea.', { ...pulito, mosse: [] });
      } else {
        const accettata = aggiorna({
          ...pulito,
          mosse: [],
          vie: [...p.vie, mosse],
          bis: false,
          coppia: ospite ? 'diversa' : undefined,
        });
        if (!accettata) return;
        festa(true);
        fuoco('.nt-principale');
        accordo(bis ? 'bis' : 'centro');
        vibra(bis ? 58 : 20);
        if (!bis) {
          const profilo = useProfilo.getState();
          profilo.registraPartita({
            gioco: 'bersaglio',
            giro: profilo.giro,
            punteggio: 100,
            stelle: 1,
            bravuraDopo: 0,
            giuste: 1,
            risolti: 1,
            puliti: p.aiuto || p.errori ? 0 : 1,
          });
        }
      }
      return;
    }
    accordo('fusione');
    vibra(15);
    const da = campo.current?.children[p.indice]?.getBoundingClientRect();
    const a = campo.current?.children[i]?.getBoundingClientRect();
    aggiorna({ ...pulito, mosse });
    fuoco('.nt-tessere [data-fusione]');
    if (!da || !a || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    requestAnimationFrame(() => {
      const unione = campo.current?.querySelector('[data-fusione]');
      if (!unione) return;
      const r = unione.getBoundingClientRect();
      // La tessera riparte dal punto di contatto, con una breve compressione.
      const x = (da.left + a.left + da.width) / 2 - r.left - r.width / 2;
      unione.animate(
        [
          { transform: 'translateX(' + x + 'px) scale(.73,1.08)' },
          { transform: 'translateY(3px) scale(1.09,.92)', offset: 0.44 },
          { transform: 'translateY(-3px) scale(.99,1.03)', offset: 0.72 },
          { transform: 'none' },
        ],
        { duration: 320, easing: 'ease-out' },
      );
    });
  }
  function annulla() {
    if (!scelta && !p.mosse.length) return;
    aggiorna({ ...pulito, mosse: scelta ? p.mosse : p.mosse.slice(0, -1) });
    suona('tap');
  }
  function indizio() {
    const suggerimento = deduci(tessere, g.meta, ospite ? undefined : bis, nota?.fase === 1 ? 2 : 1);
    aggiorna({ ...pulito, aiuto: true }, suggerimento);
    suona('cip');
  }
  function ricomincia(inDue = false) {
    aggiorna({ bis: true, coppia: inDue ? 'ospite' : undefined });
    festa(false);
    fuoco('.nt-tessere button');
    suona('cip');
  }
  function avanti() {
    if (libero) {
      imposta(prossima(numero));
      fuoco('.nt-tessere button');
      commenta(undefined);
      festa(false);
    } else if (ieri) {
      tornaOggi();
    } else nav.apri({ tipo: 'libero' });
    suona('tap');
  }
  function tornaOggi() {
    if (data || libero) nav.sostituisci({ tipo: 'oggi' });
    else {
      imposta(carica(oggi));
      commenta(undefined);
      festa(false);
    }
  }
  const come = nota?.umore ?? (scelta ? 'pensa' : conto ? 'conta' : 'attesa');
  const titolo =
    nota?.titolo ??
    (scelta
      ? scelta.n + (p.segno ? ' ' + p.segno + ' ?' : ' …')
      : (conto ??
        (ospite ? 'Tocca a te. Fai ' + g.meta : bis ? 'Un’altra strada' : 'Due modi per fare ' + g.meta)));
  const riga =
    nota?.sotto ??
    (scelta
      ? p.segno
        ? 'Ora tocca il secondo numero.'
        : 'Scegli un’operazione.'
      : conto
        ? 'Scegli il prossimo numero.'
        : bis && !ospite
          ? 'Cambia il calcolo, il bersaglio resta ' + g.meta + '.'
          : 'Usa tutti i numeri. Toccane uno.');
  const modalita = ospite
    ? 'In due · ' + dataBreve(sessione.data ?? oggi)
    : libero
      ? 'Gioco libero · ' + numero
      : 'Doppio centro · ' + dataBreve(sessione.data!);
  const cambia = libero || ieri;
  const ultimo = p.mosse.at(-1);
  return (
    <main className="nt-mondo">
      <div
        className="nt-scena"
        ref={palco}
        onKeyDownCapture={() => {
          daTastiera.current = true;
        }}
        onPointerDownCapture={() => {
          daTastiera.current = false;
        }}
      >
        <Testata apri={nav.chiudi} />
        <div className="nt-data">{modalita}</div>
        <div className="nt-teatro">
          <Osservatorio
            meta={g.meta}
            luci={soluzioni.length}
            umore={finita ? (doppio ? 'bis' : 'centro') : come}
            x={p.indice === undefined ? undefined : (p.indice * 2) / (tessere.length - 1) - 1}
          />
          <h2 className="sr-only">Arriva a {g.meta}</h2>
        </div>
        {finita ? (
          <section className={'nt-vittoria' + (festeggia ? ' nt-festa' : '')} aria-live="polite">
            <h2>{doppio ? 'Doppio centro!' : stessa ? 'Stessa idea!' : 'Centro!'}</h2>
            <div className="nt-vie">
              {soluzioni.map((s) => (
                <p key={s.chiave}>
                  {s.testo} <em>= {g.meta}</em>
                </p>
              ))}
            </div>
            {!doppio &&
              (stessa ? (
                <p>Avete fatto lo stesso conto. Ne cercate un altro insieme?</p>
              ) : (
                <p>C’è un altro modo per fare {g.meta}.</p>
              ))}
            {doppio && !libero && !ieri && (
              <p>{p.coppia === 'diversa' ? 'Un bersaglio, un’idea a testa.' : 'Domani c’è un nuovo numero.'}</p>
            )}
            <div className="nt-finale">
              {!doppio ? (
                <button className="nt-principale" onClick={() => ricomincia()}>
                  {stessa ? 'Cercatela insieme' : 'Trova l’altra strada'} <Icona nome="freccia" />
                </button>
              ) : (
                <button className="nt-principale" onClick={avanti}>
                  {libero ? 'Nuova partita' : ieri ? 'Gioca oggi' : 'Gioco libero'}
                  <Icona nome="freccia" />
                </button>
              )}
              <div>
                {!doppio && libero && (
                  <button className="nt-testo" onClick={avanti}>
                    Nuova partita
                  </button>
                )}
                {!doppio && !libero && !stessa && (
                  <button className="nt-testo" onClick={() => ricomincia(true)}>
                    Passa il telefono
                  </button>
                )}
                {sessione.data ? (
                  <Condivisione data={sessione.data} meta={g.meta} numeri={g.numeri} />
                ) : (
                  <button className="nt-testo" onClick={tornaOggi}>
                    Torna a oggi
                  </button>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="nt-banco">
            <div className="nt-conto" role="status" aria-atomic="true" data-umore={come}>
              {ospite && <small>Il primo conto è nascosto</small>}
              {bis && !ospite && (
                <small>
                  Prima via · {bis.testo} = {g.meta}
                </small>
              )}
              <h2 key={p.errori}>{titolo}</h2>
              <p>{riga}</p>
            </div>
            <div className="nt-tessere" ref={campo}>
              {tessere.map((t, i) => (
                <button
                  key={t.chiave}
                  onClick={() => tocca(i)}
                  aria-pressed={p.indice === i}
                  data-fusione={ultimo && ultimo.j - Number(ultimo.i < ultimo.j) === i ? true : undefined}
                  data-cifre={String(t.n).length}
                >
                  {t.n}
                </button>
              ))}
            </div>
            <div className="nt-operatori">
              {SEGNI.map((s, i) => (
                <button
                  key={s}
                  disabled={!scelta}
                  aria-pressed={p.segno === s}
                  aria-label={nomi[s]}
                  onClick={() => {
                    aggiorna({ segno: p.segno === s ? undefined : s });
                    accordo('segno', i);
                    fuoco('.nt-tessere button[aria-pressed=false]');
                  }}
                >
                  <Segno nome={s} />
                </button>
              ))}
            </div>
            <div className="nt-comandi">
              <button disabled={!scelta && !p.mosse.length} onClick={annulla}>
                <Segno nome="annulla" />
                Annulla
              </button>
              <button aria-label="Come si gioca" onClick={istruzioni}>
                <Segno nome="regole" />
              </button>
              <button onClick={indizio}>
                <Segno nome="indizio" />
                {nota?.fase === 1 ? 'Prima mossa' : 'Indizio'}
              </button>
            </div>
          </section>
        )}
        <nav aria-label="Altri modi di giocare" className="nt-piede">
          {finita && !doppio && !libero ? (
            <button onClick={avanti}>{ieri ? 'Gioca oggi' : 'Gioco libero'}</button>
          ) : finita ? (
            <button onClick={() => nav.apri({ tipo: 'scheda', scheda: 'palestra' })}>
              <Icona nome="fulmine" />
              Sala giochi
            </button>
          ) : p.bis ? (
            <button onClick={() => aggiorna({ ...pulito, bis: false, coppia: undefined, mosse: [] })}>
              <Icona nome="indietro" />
              {ospite ? 'Scopri il primo conto' : 'Torna al risultato'}
            </button>
          ) : (
            <button onClick={() => (cambia ? tornaOggi() : nav.apri({ tipo: 'libero' }))}>
              {cambia ? (
                <>
                  <Icona nome="calendario" />
                  Gioca oggi
                </>
              ) : (
                <>
                  <Segno nome="infinito" />
                  Gioco libero
                </>
              )}
            </button>
          )}
          {(!finita || doppio || libero) && !ospite && (
            <button onClick={() => nav.apri({ tipo: 'giro' })}>
              <Segno nome="bilancia" />
              Giro sulla bilancia
            </button>
          )}
        </nav>
        {regole && <Regole chiudi={nav.chiudi} />}
      </div>
    </main>
  );
}
