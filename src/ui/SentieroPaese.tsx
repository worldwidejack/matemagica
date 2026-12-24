import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GattoVivo } from '@/anim/Attore';
import { ascolta, menoMovimento } from '@/anim/orologio';
import { SENTIERO, livelliTappa, SENTIERO_BASE, nomeTappa, type Livello } from '@/content/sentiero';
import type { Stelle } from '@/engine/regole';
import { useProfilo } from '@/profilo/store';
import { Bottone } from './kit';
import { livelloAperto, livelloCorrente } from './progressi';
import { GIOCHI } from '@/games/registro';
import { Icona, IconaGioco } from './kit';
import { giornoLocale } from '@/profilo/progressione';
import { suona } from '@/audio/sfx';
import type { StatoSasso } from './sentiero/pezzi';
import { FAMIGLIA_DI, Segnalino, altezzaDi, appoggioDi, larghezzaDi, type Famiglia } from './Segnalino';
import linea from '../../public/paese/sentiero.json';
import camm from '../../public/paese/gatto-cammina.json';
import ripo from '../../public/paese/gatto-riposo.json';

/**
 * Il paese della matemagica (mondo 1959): il sentiero è una striscia orizzontale
 * che si scorre da sinistra a destra; i sassi stanno sulla strada dipinta.
 * Prova per il telefono: prende il posto delle isole solo sul preview, non su main.
 */
export const PEZZI = 8;
export const RAPPORTO = linea.w / linea.h; // larghezza / altezza della striscia
export const MARGINE = 0.035;
/** Il gatto fermo (sentiero) e quello che cammina: misure a schermo. */
const GATTO_FERMO = { h: 64, w: 51 };
const CAMM_H = 58;
const CAMM_W = Math.round((camm.w / camm.h) * CAMM_H);
/** Metri di strada per ogni disegno della camminata (6 disegni = un passo doppio). */
const PASSO = 13;
/** Dal passo alla posa di riposo: ms per disegno. */
const MS_RIPOSO = 82;
const SCALA = CAMM_H / camm.h; // px a schermo per ogni px del foglio
/** Quanto paese si vede davanti al gatto, in livelli, e quanto è morbido il bordo della nebbia. */
export const VISTA = 0.55;
export const NEBBIA = '6, 10, 34';
/**
 * Prova B (`?sentiero=b`, Jack 13/11 «fammi vedere prima»): stesso paese, ma un pulsante
 * solo per tutti i giochi e il gatto fermo accanto al livello attuale. Completato un livello
 * il pulsante si accende, la camera scorre e il gatto è già al prossimo: meno di un secondo.
 * Senza parametro resta la versione A (segnalini animati, gatto che cammina).
 */
const SEMPLICE = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('sentiero') === 'b';
const MS_ACCENDI = 350;
const MS_SCORRI = 600;
const famigliaDi = (l: Livello | undefined): Famiglia => (SEMPLICE ? 'pulsante' : l ? FAMIGLIA_DI[l.gioco] : 'fiore-a');

function statoDi(l: Livello, corrente: number, stelle: Record<string, Stelle>): StatoSasso {
  const i = l.numero - 1;
  if (i === corrente) return 'attuale';
  if ((stelle[l.id] ?? 0) > 0) return 'fatto';
  return livelloAperto(i, stelle) ? 'aperto' : 'chiuso';
}

/** Dove sta il livello i (di n): frazione in x, percentuale in y sulla strada. */
export function postoDi(i: number, n: number): { x: number; y: number } {
  const x = MARGINE + (1 - 2 * MARGINE) * (n <= 1 ? 0 : i / (n - 1));
  const k = Math.min(linea.y.length - 1, Math.round((x * linea.w) / linea.step));
  return { x, y: linea.y[k] ?? 62 };
}

export function SentieroPaese({
  onLivello,
  onSfida,
  onDue,
  onStoria,
  appenaFatto,
  onVisto,
}: {
  onLivello: (l: Livello) => void;
  onSfida: () => void;
  onDue: () => void;
  onStoria: (id: string) => void;
  /** Il livello che ha appena preso la prima stella: il suo segnalino sboccia. */
  appenaFatto?: string;
  onVisto?: () => void;
}) {
  const stelle = useProfilo((p) => p.stelleLivelli);
  const livelli = SENTIERO_BASE;
  const prossimo = livelloCorrente(stelle);
  const corrente = Math.min(prossimo, livelli.length - 1);
  const finito = prossimo >= livelli.length;
  const sfidaFatta = useProfilo(p => p.sfide[giornoLocale(new Date())]);
  const rifScorri = useRef<HTMLDivElement>(null);
  const [daSbocciare] = useState(() => appenaFatto ?? SENTIERO[Number(new URLSearchParams(location.search).get('cammino')?.replace(/^L/, '')) - 1]?.id);
  // Completato un livello: fiore → il gatto cammina fino al sasso dopo (la camera lo segue) → la nebbia si ritira.
  const [cammino] = useState<{ da: number; a: number } | null>(() => {
    const da = daSbocciare ? SENTIERO.slice(0, 40).findIndex((l) => l.id === daSbocciare) : -1;
    const a = livelloCorrente(stelle);
    return da >= 0 && a > da && a < 40 && !menoMovimento() ? { da, a } : null;
  });
  const [fase, setFase] = useState<'fiore' | 'cammina' | 'riposo' | 'fine'>(cammino ? 'fiore' : 'fine');
  const rifGatto = useRef<HTMLSpanElement>(null);
  const rifRiposo = useRef<HTMLSpanElement>(null);
  const rifNebbia = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (appenaFatto) onVisto?.();
  }, [appenaFatto, onVisto]);
  const quadro = useRef<HTMLDivElement>(null);
  const [alto, setAlto] = useState(() => Math.round(window.innerHeight * 0.62));

  useLayoutEffect(() => {
    const el = quadro.current;
    if (!el) return;
    const misura = () => setAlto(el.clientHeight);
    const observer = new ResizeObserver(misura);
    misura();
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const largo = alto * RAPPORTO;
  const n = livelli.length;
  const distanza = ((1 - 2 * MARGINE) * largo) / (n - 1); // px fra un sasso e il prossimo

  /** Dove sta il gatto fermo accanto al sasso i: centro in x e piedi in y (px della striscia). */
  const gattoDi = (i: number) => {
    const p = postoDi(i, n);
    const l = livelli[i];
    const fam = famigliaDi(l);
    const mh = altezzaDi(fam);
    const y0 = (p.y * alto) / 100;
    return {
      x: p.x * largo - larghezzaDi(fam) / 2 + 6 - GATTO_FERMO.w / 2,
      y: y0 + (appoggioDi(fam) === 'centro' ? mh / 2 : 0.12 * mh),
    };
  };
  /** Dove finisce la nebbia quando sei arrivato al livello c. */
  const bordoNebbia = (c: number) => finito ? largo + 700 : postoDi(Math.min(c, n - 1), n).x * largo + VISTA * distanza;
  const SFUMA = Math.max(120, distanza * 0.4);

  // All'apertura la strada si porta sul sasso a cui sei arrivato (o, se c'è la sequenza, dove parte il gatto).
  useLayoutEffect(() => {
    const el = rifScorri.current;
    if (!el) return;
    if (cammino) {
      el.scrollLeft = Math.max(0, gattoDi(cammino.da).x - el.clientWidth * 0.45);
      return;
    }
    const { x } = postoDi(Math.min(corrente, n - 1), n);
    el.scrollLeft = x * largo - el.clientWidth * 0.53;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corrente, alto, n]);

  // Il fiore sboccia (circa 1,7 s), poi parte il gatto.
  useEffect(() => {
    if (!cammino) return;
    const t = window.setTimeout(() => setFase('cammina'), SEMPLICE ? MS_ACCENDI : 1040);
    return () => window.clearTimeout(t);
  }, [cammino]);

  // Il cammino: il gatto, la camera e la nebbia vanno insieme, tutto da un solo orologio.
  useEffect(() => {
    if (!cammino || fase !== 'cammina' || SEMPLICE) return;
    const el = rifScorri.current;
    const gatto = rifGatto.current;
    const nebbia = rifNebbia.current;
    if (!el || !gatto || !nebbia) return;
    const A = gattoDi(cammino.da);
    const B = gattoDi(cammino.a);
    const dist = B.x - A.x;
    const durata = Math.min(1900, Math.max(1000, dist / 0.19));
    const e0 = bordoNebbia(cammino.da);
    const e1 = bordoNebbia(cammino.a);
    const yStrada = (x: number) => {
      const t = Math.min(linea.y.length - 1, Math.max(0, (x / largo) * (linea.w / linea.step)));
      const k = Math.floor(t);
      const a = linea.y[k] ?? 62;
      const b = linea.y[Math.min(linea.y.length - 1, k + 1)] ?? a;
      return ((a + (b - a) * (t - k)) * alto) / 100;
    };
    const dA = A.y - yStrada(A.x);
    const dB = B.y - yStrada(B.x);
    const max = Math.max(0, largo - el.clientWidth);
    let t0 = 0;
    const stop = ascolta((ora) => {
      if (!t0) t0 = ora;
      const p = Math.min(1, (ora - t0) / durata);
      const e = p * p * (3 - 2 * p);
      const x = A.x + dist * e;
      const y = yStrada(x) + dA + (dB - dA) * e;
      const f = Math.floor(((x - A.x) / PASSO)) % camm.n;
      // Il gatto sale e scende con l'ondulazione della strada e si inclina un poco con lei.
      const pend = Math.atan2(yStrada(x + 30) - yStrada(x - 30), 60);
      const grado = Math.max(-10, Math.min(10, ((pend * 180) / Math.PI) * 1.2));
      gatto.style.transform = `translate(${x - CAMM_W / 2}px, ${y - CAMM_H}px) rotate(${grado}deg)`;
      gatto.style.backgroundPosition = `${(f / (camm.n - 1)) * 100}% 0`;
      // La camera sta un po' davanti al gatto e, camminando, si sposta ancora più avanti.
      el.scrollLeft = Math.min(max, Math.max(0, x - el.clientWidth * (0.45 - 0.15 * e)));
      nebbia.style.transform = `translateX(${e0 + (e1 - e0) * e - SFUMA}px)`;
      if (p >= 1) {
        stop();
        setFase('riposo');
      }
    });
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cammino, fase]);

  // Prova B: niente camminata. La camera e la nebbia scorrono al livello dopo, dove il gatto compare.
  useEffect(() => {
    if (!cammino || fase !== 'cammina' || !SEMPLICE) return;
    const el = rifScorri.current;
    const nebbia = rifNebbia.current;
    if (!el || !nebbia) return;
    const B = gattoDi(cammino.a);
    const e0 = bordoNebbia(cammino.da);
    const e1 = bordoNebbia(cammino.a);
    const max = Math.max(0, largo - el.clientWidth);
    const s0 = el.scrollLeft;
    const s1 = Math.min(max, Math.max(0, B.x - el.clientWidth * 0.3));
    let t0 = 0;
    const stop = ascolta((ora) => {
      if (!t0) t0 = ora;
      const p = Math.min(1, (ora - t0) / MS_SCORRI);
      const e = p * p * (3 - 2 * p);
      el.scrollLeft = s0 + (s1 - s0) * e;
      nebbia.style.transform = `translateX(${e0 + (e1 - e0) * e - SFUMA}px)`;
      if (p >= 1) {
        stop();
        setFase('fine');
      }
    });
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cammino, fase]);

  // Arrivato, il gatto si ferma e si siede: qualche disegno dal passo alla posa di riposo.
  useEffect(() => {
    if (!cammino || fase !== 'riposo') return;
    const el = rifRiposo.current;
    let t0 = 0;
    const stop = ascolta((ora) => {
      if (!t0) t0 = ora;
      const f = Math.min(ripo.n - 1, Math.floor((ora - t0) / MS_RIPOSO));
      if (el) el.style.backgroundPosition = `${(f / (ripo.n - 1)) * 100}% 0`;
      if (ora - t0 >= ripo.n * MS_RIPOSO + 120) {
        stop();
        setFase('fine');
      }
    });
    return stop;
  }, [cammino, fase]);

  const inSequenza = !!cammino && fase !== 'fine';
  const partenza = cammino ? gattoDi(cammino.da) : null;
  const attuale = SENTIERO[prossimo]!;
  const tappa = attuale.tappa;
  const livelliQui = livelliTappa(tappa);
  const prima = livelliQui[0]!.numero - 1;
  const carta = SENTIERO.find(l => l.id === daSbocciare)?.storia;
  const album = useProfilo(p => p.carte);
  const ultima = (stelle[attuale.id] ?? 0) > 0;
  const titolo = finito ? (ultima ? 'Tutte le stelle!' : 'Oltre il paese') : corrente === 0 ? 'Il primo fiore' : GIOCHI[attuale.gioco].titolo;
  const invito = finito ? nomeTappa(tappa) + ' · ' + (prossimo - prima + 1) + '/' + livelliQui.length : 'Tappa ' + tappa + ' di 8  ·  Livello ' + attuale.numero + ' di 40';

  return (
    <section className="viaggio">
      <div className="titolo-luogo">
        <p className="occhiello">{invito}</p>
        <h1>{titolo}</h1>
        <div className="stelle-tappa" aria-label="Progressi della tappa">
          {livelliQui.map((l, k) =>
            <span key={l.id} className={stelle[l.id] ? 'presa' : prossimo === prima + k ? 'qui' : ''}>
              {stelle[l.id] ? '★' : '✦'}
            </span>
          )}
        </div>
      </div>
      <div className="panorama" ref={quadro}>
      <div
        ref={rifScorri}
        className="overflow-y-hidden"
        style={{ height: alto, scrollbarWidth: 'none', overflowX: inSequenza ? 'hidden' : 'auto' }}
      >
        <div className="relative" style={{ width: largo, height: alto }}>
          <div className="absolute inset-0 flex">
            {Array.from({ length: PEZZI }, (_, i) => (
              <img
                key={i}
                src={`/paese/p${i + 1}.webp`}
                alt=""
                draggable={false}
                loading={i < 2 ? 'eager' : 'lazy'}
                className="h-full"
                style={{ width: `${100 / PEZZI}%`, maxWidth: 'none', flexShrink: 0 }}
              />
            ))}
          </div>
          {livelli.map((l, i) => {
            const p = postoDi(i, livelli.length);
            const fam = famigliaDi(l);
            const stato = statoDi(l, prossimo, stelle);
            return (
              <div
                key={l.id}
                className="absolute"
                style={{
                  left: `${p.x * 100}%`,
                  top: `${p.y}%`,
                  transform: appoggioDi(fam) === 'centro' ? 'translate(-50%, -50%)' : 'translate(-50%, -88%)',
                  zIndex: stato === 'attuale' ? 3 : 2,
                }}
              >
                <Segnalino
                  famiglia={fam}
                  stato={stato}
                  numero={l.numero}
                  stelle={stelle[l.id] ?? 0}
                  etichetta={`Livello ${l.numero}${stato === 'chiuso' ? ', chiuso' : ''}`}
                  sboccia={daSbocciare === l.id}
                  onTocca={() => onLivello(l)}
                />
                {i === corrente && !inSequenza && (
                  <GattoVivo
 altezza={GATTO_FERMO.h}
 className="pointer-events-none absolute"
 style={{ right: '100%', bottom: 0, marginRight: -6 }}
                  />
                )}
              </div>
            );
          })}
          {/* Il gatto fermo accanto al sasso da cui parte, poi quello che cammina. */}
          {inSequenza && partenza && fase === 'fiore' && (
            <GattoVivo
 altezza={GATTO_FERMO.h}
 className="pointer-events-none absolute left-0 top-0"
 style={{ zIndex: 5, transform: `translate(${partenza.x - GATTO_FERMO.w / 2}px, ${partenza.y - GATTO_FERMO.h}px)` }}
            />
          )}
          {inSequenza && partenza && fase === 'cammina' && !SEMPLICE && (
            <span
              ref={rifGatto}
              className="pointer-events-none absolute left-0 top-0"
              style={{
                width: CAMM_W,
                height: CAMM_H,
                zIndex: 5,
                transform: `translate(${partenza.x - CAMM_W / 2}px, ${partenza.y - CAMM_H}px)`,
                transformOrigin: '50% 100%',
                backgroundImage: `url(${import.meta.env.BASE_URL}paese/gatto-cammina.webp)`,
                backgroundSize: `${camm.n * 100}% 100%`,
                backgroundRepeat: 'no-repeat',
              }}
            />
          )}
          {inSequenza && cammino && fase === 'cammina' && SEMPLICE && (
            <GattoVivo
 altezza={GATTO_FERMO.h}
 className="pointer-events-none absolute left-0 top-0"
 style={{
                zIndex: 5,
                transform: `translate(${gattoDi(cammino.a).x - GATTO_FERMO.w / 2}px, ${gattoDi(cammino.a).y - GATTO_FERMO.h}px)`,
                animation: `comparsa ${MS_SCORRI * 0.6}ms ${MS_SCORRI * 0.4}ms both`,
              }}
            />
          )}
          {inSequenza && fase === 'riposo' && cammino && (
            <span
              ref={rifRiposo}
              className="pointer-events-none absolute left-0 top-0"
              style={{
                width: ripo.w * SCALA,
                height: ripo.h * SCALA,
                zIndex: 5,
                transform: `translate(${gattoDi(cammino.a).x - (ripo.w * SCALA) / 2}px, ${gattoDi(cammino.a).y - ripo.h * SCALA}px)`,
                backgroundImage: `url(${import.meta.env.BASE_URL}paese/gatto-riposo.webp)`,
                backgroundSize: `${ripo.n * 100}% 100%`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: '0% 0',
              }}
            />
          )}
          {/* La nebbia: copre il paese che non hai ancora raggiunto e si ritira a ogni livello. */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ zIndex: 4 }}>
            <div
              ref={rifNebbia}
              className="absolute top-0 bottom-0 left-0"
              style={{
                width: largo + SFUMA,
                transform: `translateX(${bordoNebbia(cammino && (fase === 'fiore' || fase === 'cammina') ? cammino.da : corrente) - SFUMA}px)`,
                background: `linear-gradient(90deg, rgba(${NEBBIA},0) 0, rgba(${NEBBIA},0.55) ${SFUMA * 0.45}px, rgba(${NEBBIA},0.94) ${SFUMA}px, rgb(${NEBBIA}) 100%)`,
              }}
            />
          </div>
        </div>
      </div>

      </div>

      <div className="azioni-viaggio">
        {carta && album.includes(carta) &&
          <button className="premio-carta" onClick={() => onStoria(carta)}>
            <Icona nome="carte" className="size-5" /> Leggi la nuova carta
          </button>}
        <Bottone freccia className="gioca" onClick={() => onLivello(attuale)}>
          <IconaGioco className="size-10" gioco={attuale.gioco} />
          {finito ? ultima ? 'Rigioca il finale' : 'Gioca tra le stelle' : corrente === 0 ? 'Gioca il primo livello' : 'Gioca il livello ' + attuale.numero}
        </Bottone>
        <div className="alternative">
          <button onClick={() => { suona('tap'); onSfida(); }}>
            <Icona nome="calendario" className="size-5" />
            {sfidaFatta ? 'Sfida · ' + sfidaFatta.punteggio + ' pt' : 'Sfida di oggi'}
          </button>
          <button onClick={() => { suona('tap'); onDue(); }}>
            <svg className="size-6" fill="none" stroke="currentColor" strokeWidth="1.85" viewBox="0 0 24 24" aria-hidden>
              <circle cx="7.5" cy="8" r="3" /><circle cx="16.5" cy="8" r="3" />
              <path d="M2 19v-1a5 5 0 0 1 10 0v1m0-1a5 5 0 0 1 10 0v1" strokeLinecap="round" />
            </svg>
            Gioca in due
          </button>
        </div>
      </div>
    </section>
  );
}
