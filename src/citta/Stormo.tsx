import { useState, useEffect, useRef } from 'react';
import { Pronto } from '@/engine/Pronto';
import { Icona } from '@/ui/kit';
import { Suoni } from '@/ui/Suoni';
import { menoMovimento } from '@/anim/orologio';
import { accordo, strumento, suona, vibra } from '@/audio/sfx';
import { salvaAccordo } from '@/viaggio/partitura';
import { Micio, Passero } from './Attori';
import { partita, somma, soluzioni } from './pesi';
import { FineLuogo } from '@/ui/FineLuogo';
import type { FinePartita, PlayProps } from '@/engine/partita';
import type { RiepilogoPartita } from '@/profilo/store';
import './volo.css';

type Esito = { fine: FinePartita; riepilogo: RiepilogoPartita };
const colori = ['var(--vi-fire)', 'var(--vi-gold)', 'var(--vi-lilac)'];

// Ogni addendo colora un tratto. Con pesi grandi le stelle diventano
// segmenti di lunghezza proporzionale, con una tacca ogni cinque unità.
function Partitura({ meta, posati }: { meta: number; posati: number[] }) {
  const numero = Math.max(somma(posati), meta);
  if (numero > 14)
    return (
      <g>
        <rect x="47" y="194" width="281" height="10" rx="5" fill="var(--vi-ink)" />
        {posati.map((n, i) => {
          const prima = somma(posati.slice(0, i));
          return (
            <rect
              key={i}
              x={47 + (281 * prima) / numero}
              y="194"
              width={(281 * n) / numero}
              height="10"
              fill={colori[i]}
            />
          );
        })}
        {Array.from({ length: Math.floor(numero / 5) }, (_, i) => (
          <rect key={i} x={47 + (281 * (i + 1) * 5) / numero} y="194" width="1" height="5" fill="var(--vi-milk)" />
        ))}
        {numero > meta && (
          <rect
            x={47 + (281 * meta) / numero}
            width="3"
            y="188"
            height="22"
            fill="var(--vi-fire)"
            stroke="var(--vi-ink)"
          />
        )}
      </g>
    );
  return Array.from({ length: numero }, (_, i) => {
    const posto = posati.findIndex((_, j) => somma(posati.slice(0, j + 1)) > i);
    const x = 188 + (i - (numero - 1) / 2) * Math.min(39, 270 / (numero - 1));
    return (
      <g key={i} transform={'translate(' + x + ' 200)'}>
        <circle r="5" fill="var(--vi-ink)" stroke="var(--vi-lilac)" />
        {posto >= 0 && (
          <g className="sf-nota" style={{ animationDelay: (i - somma(posati.slice(0, posto))) * 32 + 'ms' }}>
            <circle r={numero > 11 ? 8 : 10} fill={colori[posto]} stroke="var(--vi-milk)" strokeWidth="1.5" />
            {i >= meta ? (
              <path d="M-5 -5L5 5M5 -5L-5 5" stroke="var(--vi-ink)" strokeWidth="2.5" />
            ) : (
              <path
                d="M0 -7 Q.5 -.5 6 0Q.5 .5 0 7Q-.5 .5 -6 0Q-.5 -.5 0 -7"
                fill={posto === 0 ? 'var(--vi-milk)' : 'var(--vi-ink)'}
              />
            )}
          </g>
        )}
      </g>
    );
  });
}

function Luna({ meta, posati, angolo }: { meta: number; posati: number[]; angolo: number }) {
  return (
    <svg className="sf-luna" viewBox="0 0 375 375" aria-hidden>
      <ellipse
        cx="187.5"
        cy="188"
        rx="225"
        ry="96"
        transform="rotate(-19 188 188)"
        stroke="var(--vi-lilac)"
        opacity=".6"
        fill="none"
      />
      <g className="sf-leva" style={{ rotate: angolo + 'deg' }}>
        <path d="M40 181A148 148 0 0 1 336 181" fill="var(--vi-lilac)" />
        <path d="M41 212H335A147 147 0 0 1 41 212" fill="var(--vi-purple)" />
        <path d="M11 182H363L349 188H31Z" fill="var(--vi-gold)" />
        <circle cx="187.5" cy="184" r="6" fill="var(--vi-fire)" stroke="var(--vi-ink)" strokeWidth="2" />
        <Partitura meta={meta} posati={posati} />
      </g>
      <path d="M188 216L202 332H164L186 216Z" fill="var(--vi-ink)" />
      <path d="M180 224L161 327L155 332H172L187 224" fill="var(--vi-purple)" />
      <path d="M-24 261Q45 335 310 226" stroke="var(--vi-milk)" fill="none" />
      <circle cx="119" cy="285" r="7" fill="var(--vi-fire)" />
      <path
        d="M35 42Q37 60 49 61Q37 62 35 80Q34 62 21 61Q34 60 35 42M346 207Q347 216 353 217Q347 218 346 227Q345 218 339 217Q345 216 346 207"
        fill="var(--vi-milk)"
      />
    </svg>
  );
}

export function Stormo(props: PlayProps) {
  const [avviato, avvia] = useState(false);
  if (avviato) return <Equilibri {...props} />;
  return (
    <Pronto gioco="stormo" titolo="Sul filo" totale={3} etichetta={props.etichetta} nelViaggio={props.luogo !== undefined}
      onVia={() => { suona('tap'); avvia(true); }} onEsci={() => props.onEsci(false)} />
  );
}

function Equilibri({ luogo, onFine, onEsci, bravura, inPalestra }: PlayProps) {
  const grado = luogo === 0 ? 0 : Math.max(1, bravura);
  const [giro, cambia] = useState(0);
  const [prove, prepara] = useState(() => partita(Math.random, grado));
  const [posati, scegli] = useState<number[]>([]);
  const [aiuto, aiuta] = useState(false);
  const [assistito, ricorda] = useState(false);
  const [fine, termina] = useState<Esito>();
  const [assistenze, segna] = useState(0);
  const [sguardo, guarda] = useState(0);
  const chiuso = useRef(false);
  const primo = useRef<3 | 4>(3);
  const prova = prove[giro]!;
  const { fila, meta, posti } = prova;
  const totale = somma(posati);
  const pieno = posati.length === posti;
  const pari = pieno && totale === meta;
  const errori = pieno && !pari;
  const differenza = totale - meta;
  const angolo = pari ? 0 : (differenza > 0 ? 1 : -1) * Math.min(13, 3 + (Math.abs(differenza) / meta) * 13);
  const soluzioniValide = soluzioni(prova);
  const soluzione = soluzioniValide.find((s) => posati.every((n) => s.includes(n)));
  const suggerito = soluzione?.find((n) => !posati.includes(n));
  const togli = posati.find((n) => !soluzioniValide[0]?.includes(n));
  const aiutoTesto = suggerito ? 'Prova con il ' + suggerito + '.' : 'Tocca il ' + togli + ' per toglierlo.';

  useEffect(() => {
    if (!pari) return;
    const t = setTimeout(
      () => {
        if (giro < 2) {
          scegli([]);
          cambia(giro + 1);
          aiuta(false);
          ricorda(false);
          guarda(0);
        } else if (!chiuso.current) {
          chiuso.current = true;
          const stelle = assistenze === 0 ? 3 : assistenze === 1 ? 2 : 1;
          const f: FinePartita = {
            stelle,
            punteggio: 300 - 30 * assistenze,
            bravuraDopo: Math.min(10, bravura + (stelle === 3 ? 1 : 0.25)),
            puliti: 3 - assistenze,
            risolti: 3,
            dati: [{ etichetta: 'Equilibri', valore: '3 su 3' }],
          };
          if (luogo === 0) salvaAccordo(primo.current);
          termina({ fine: f, riepilogo: onFine(f) });
        }
      },
      menoMovimento() ? 420 : 740,
    );
    return () => clearTimeout(t);
  }, [pari, giro, onFine, assistenze, bravura, luogo]);

  if (fine)
    return (
      <FineLuogo
        {...fine}
        vittorie={3}
        luogo={luogo ?? 0}
        allenamento={inPalestra}
        onAncora={() => {
          chiuso.current = false;
          prepara(partita(Math.random, grado));
          cambia(0);
          aiuta(false);
          segna(0);
          ricorda(false);
          scegli([]);
          guarda(0);
          termina(undefined);
        }}
        onEsci={() => onEsci(true)}
        onCasa={() => onEsci(false)}
      />
    );

  function tocca(n: number) {
    if (pari) return;
    const rientra = posati.includes(n);
    const gruppo = rientra ? posati.filter((x) => x !== n) : [...(pieno ? posati.slice(0,-1) : posati), n];
    scegli(gruppo);
    aiuta(false);
    guarda(0);
    const completo = gruppo.length === posti;
    if (completo && somma(gruppo) === meta) {
      if (luogo === 0 && giro === 0) primo.current = gruppo[0] === 4 ? 4 : 3;
      accordo('fusione');
      vibra(22);
    } else if (completo) {
      accordo('dubbio');
      vibra(9);
    } else {
      if (rientra) suona('tick');
      else strumento(1, 3 + (n % 8));
      vibra(9);
    }
  }

  const postiSopra = posti === 2 ? [-0.31, 0.31] : [-0.365, 0.174, 0.37];
  const centro = posti === 2 ? 0 : -0.095;
  const verticale = (x: number) =>
    'calc(100% - var(--fulcro) + var(--luna) * ' + (0.014 - x * Math.sin((angolo * Math.PI) / 180)) + ')';
  const orizzontale = (x: number) => 'calc(50% + var(--luna) * ' + x + ')';
  const istruzione = pari
    ? 'In equilibrio!'
    : aiuto
      ? aiutoTesto
      : errori
        ? (totale > meta ? 'Troppo.' : 'Troppo poco.') + ' Cambia il ' + posati.at(-1) + ' o togli un peso.'
        : posati.length === 0
          ? 'Tocca ' + (posti === 2 ? 'due' : 'tre') + ' uccellini.'
          : posati.length === 1
            ? 'Tocca il secondo uccellino.'
            : 'Tocca il terzo uccellino.';
  return (
    <section className={'citta sul-filo' + (pari ? ' in-pari' : '')}>
      <div className="sf-cielo">
        <header className="vi-header">
          <button onClick={() => onEsci(false)} aria-label="Esci">
            <Icona nome="chiudi" />
          </button>
          <h1 className="vi-logo">Sul filo</h1>
          <Suoni />
        </header>
        <div className="sf-meta sinistro">
          <span aria-label={'Equilibrio ' + (giro + 1) + ' di 3'}>Equilibrio {giro + 1} di 3</span>
          <p>
            Fai <b className="ottone">{meta}</b> con {posti === 2 ? 'due' : 'tre'}
          </p>
        </div>
        <Luna meta={meta} posati={posati} angolo={angolo} />
        <div className="sf-micio" style={{ left: orizzontale(centro), bottom: verticale(centro) }}>
          <Micio
            inclinazione={angolo}
            sguardo={pari ? 0 : sguardo || (posati.length ? 1 : -1)}
            posa={pari ? 'complice' : errori ? 'occhi' : posati.length ? 'conta' : 'riposo'}
            inGiro
          />
        </div>
        {postiSopra.map(
          (x, i) =>
            i >= posati.length && (
              <span
                key={i}
                aria-hidden
                className="sf-incognita"
                style={{ left: orizzontale(x), bottom: verticale(x) }}
              >
                ?
              </span>
            ),
        )}
        <div className="sf-filo" />
        {fila.map((n, i) => {
          const posto = posati.indexOf(n);
          const su = posto !== -1;
          const x = su ? postiSopra[posto]! : (i - (fila.length - 1) * 0.5) * (0.96 / fila.length);
          const sinistra = x < 0;
          const suggerisci = aiuto && (suggerito ?? togli) === n;
          return (
            <button
              key={giro + '-' + n}
              className={'volatile' + (su ? ' posato' : '') + (suggerisci ? ' suggerito' : '')}
              style={{
                left: su ? orizzontale(x) : 50 + 100 * x + '%',
                bottom: su ? verticale(x) : 'var(--filo)',
                width: su ? 'calc(var(--luna) * ' + (posti === 2 ? 0.2 : 0.184) + ')' : 91 / fila.length + '%',
              }}
              aria-label={'Uccellino ' + n}
              aria-pressed={su}
              onClick={() => tocca(n)}
              onPointerEnter={() => guarda(sinistra ? -1 : 1)}
              onPointerLeave={() => guarda(0)}
              onFocus={() => guarda(sinistra ? -1 : 1)}
              onBlur={() => guarda(0)}
            >
              <Passero tono={i} verso={sinistra ? 1 : -1} n={n} />
            </button>
          );
        })}
        <footer>
          <div aria-live="polite">
            <div className="sf-somma">
              {postiSopra.map((_, i) => (
                <span key={i}>
                  {i > 0 ? ' + ' : ''}
                  <b style={{ color: posati[i] ? colori[i] : undefined }}>{posati[i] ?? '?'}</b>
                </span>
              ))}
              {' = '}
              {pieno ? totale : meta}
            </div>
            <p>{istruzione}</p>
          </div>
          <button
            disabled={pari}
            onClick={() => {
              suona('tap');
              if (!assistito) {
                segna(assistenze + 1);
                ricorda(true);
              }
              aiuta(!aiuto);
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M9 22H15M9 18H15Q15 16 17 14A7 7 0 1 0 7 14Q9 16 9 18Z" />
            </svg>
            {aiuto ? 'Nascondi aiuto' : 'Un indizio'}
          </button>
        </footer>
      </div>
    </section>
  );
}
