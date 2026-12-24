import { useLayoutEffect, useRef, useState } from 'react';
import { suona } from '@/audio/sfx';
import { nomeTappa, SENTIERO } from '@/content/sentiero';
import { OBIETTIVI, avanzamento, completata, giornataVuota, missioniDel } from '@/profilo/giornata';
import { giornoLocale } from '@/profilo/progressione';
import { useProfilo } from '@/profilo/store';
import { Icona, Scheda } from './kit';
import { livelloCorrente } from './progressi';
import { SfidaDelGiorno } from './SfidaDelGiorno';

/** I contatori completi sono nel profilo. */
export function Intestazione({ onSfida }: { onSfida: () => void }) {
  const muto = useProfilo((p) => p.muto);
  const setMuto = useProfilo((p) => p.setMuto);
  const stelleLivelli = useProfilo((p) => p.stelleLivelli);
  const giornataSalvata = useProfilo((p) => p.giornata);
  const obiettivo = useProfilo((p) => p.benvenuto.obiettivo);
  const setObiettivo = useProfilo((p) => p.setObiettivo);
  const [aperta, setAperta] = useState(false);
  const anello = useRef<HTMLButtonElement>(null);
  const pannello = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialogo = pannello.current;
    if (!aperta || !dialogo) return;
    const origine = anello.current;
    const pagina = document.documentElement;
    const scorrimento = pagina.style.overflow;
    // showModal esclude i giochi sottostanti anche dalla navigazione da tastiera.
    dialogo.showModal();
    pagina.style.overflow = 'hidden';
    return () => {
      dialogo.close();
      pagina.style.overflow = scorrimento;
      origine?.focus({ preventScroll: true });
    };
  }, [aperta]);

  const oggi = giornoLocale(new Date());
  const giornata = giornataSalvata.giorno === oggi ? giornataSalvata : giornataVuota(oggi);
  const missioni = missioniDel(oggi);
  const fatte = missioni.filter((m) => completata(m, giornata)).length;
  const quota = Math.min(1, giornata.partite / obiettivo);
  const tappa = SENTIERO[livelloCorrente(stelleLivelli)]!.tappa;

  return (
    <>
      <header className="barra sticky top-0 z-30 flex items-center gap-2">
        <button
          ref={anello}
          aria-haspopup="dialog"
          aria-expanded={aperta}
          onClick={() => {
            suona('tap');
            setAperta(true);
          }}
          className="grid size-11 place-items-center"
          aria-label={`Oggi, ${giornata.partite} ${giornata.partite === 1 ? 'partita' : 'partite'}, ${fatte} ${fatte === 1 ? 'missione completata' : 'missioni completate'}`}
        >
          <Icona nome="calendario" />
        </button>
        <span className="vi-logo">Matemagica</span>
        <button
          onClick={() => setMuto(!muto)}
          className="grid size-11 place-items-center"
          aria-label={muto ? 'Attiva i suoni' : 'Togli i suoni'}
        >
          <Icona nome={muto ? 'muto' : 'suono'} />
        </button>
      </header>

      {aperta && (
        <dialog
          ref={pannello}
          aria-labelledby="titolo-oggi"
          className="fixed inset-0 m-auto mb-0 max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain border-0 bg-transparent p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] backdrop:bg-notte-950/60 backdrop:backdrop-blur-sm [&_button:focus-visible]:outline-inchiostro!"
          onCancel={(e) => {
            e.preventDefault();
            setAperta(false);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setAperta(false);
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
            const comandi = e.currentTarget.querySelectorAll<HTMLElement>('button:enabled, input:checked, a[href]');
            const primo = comandi[0];
            const ultimo = comandi[comandi.length - 1];
            if (primo && ultimo && e.target === (e.shiftKey ? primo : ultimo)) {
              e.preventDefault();
              (e.shiftKey ? ultimo : primo).focus();
            }
          }}
        >
          <div className="animate-sale">
            <Scheda className="p-5">
              <div className="flex items-center gap-3">
                <div className="relative h-16 w-16 shrink-0">
                  <Anello quota={quota} scuro />
                  <span className="titolo absolute inset-0 flex items-center justify-center text-lg font-semibold">
                    {Math.min(giornata.partite, obiettivo)}/{obiettivo}
                  </span>
                </div>
                <div className="flex-1">
                  <h2 id="titolo-oggi" className="text-2xl font-semibold">
                    Oggi
                  </h2>
                  <p className="text-inchiostro-chiaro">
                    {quota >= 1
                      ? 'Traguardo raggiunto!'
                      : `Traguardo facoltativo · ${obiettivo} ${obiettivo === 1 ? 'partita' : 'partite'}`}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Chiudi il pannello di oggi"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-panna-50"
                  onClick={() => setAperta(false)}
                >
                  <Icona nome="chiudi" />
                </button>
              </div>
              <div className="mt-4 flex gap-2" role="radiogroup" aria-label="Obiettivo del giorno">
                {OBIETTIVI.map((o) => (
                  <label key={o.partite} className="relative min-w-0 flex-1 cursor-pointer text-center">
                    <input
                      type="radio"
                      name="obiettivo-oggi"
                      value={o.partite}
                      className="peer sr-only"
                      checked={obiettivo === o.partite}
                      onChange={() => {
                        suona('tap');
                        setObiettivo(o.partite);
                      }}
                    />
                    <span className="block rounded-2xl bg-panna-50 py-2 text-[clamp(12px,3.8vw,14px)] text-inchiostro-chiaro peer-checked:bg-oro-400 peer-checked:font-bold peer-checked:text-inchiostro peer-focus:outline-2 peer-focus:outline-offset-2 peer-focus:outline-inchiostro">
                      {o.nome}
                      <span className="sr-only">
                        {' '}
                        · {o.partite} {o.partite === 1 ? 'partita' : 'partite'} ·{' '}
                      </span>
                      <span className="block text-xs">{o.durata.replace(' al giorno', '')}</span>
                    </span>
                  </label>
                ))}
              </div>
              <h3 className="mt-5 text-lg font-semibold">Missioni facoltative</h3>
              <ul className="mt-2 flex flex-col gap-3">
                {missioni.map((m) => {
                  const a = avanzamento(m, giornata);
                  const ok = a >= m.obiettivo;
                  return (
                    <li key={m.id} className="rounded-2xl bg-panna-50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className={ok ? 'line-through opacity-60' : ''}>{m.testo}</span>
                        <span className="shrink-0 text-sm font-bold text-oro-700">
                          {ok ? '✓' : `+${m.premioXp} XP`}
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-panna-200">
                        <div
                          className="h-full rounded-full bg-oro-500 transition-[width]"
                          style={{ width: `${(a / m.obiettivo) * 100}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5">
                <SfidaDelGiorno
                  onGioca={() => {
                    setAperta(false);
                    onSfida();
                  }}
                />
              </div>
              <p className="mt-4 text-center text-sm text-inchiostro-chiaro">
                {tappa <= 8 ? 'Tappa ' + tappa + ' di 8' : nomeTappa(tappa)}
              </p>
            </Scheda>
          </div>
        </dialog>
      )}
    </>
  );
}

/** Anello di avanzamento dell'obiettivo del giorno. */
function Anello({ quota, scuro }: { quota: number; scuro?: boolean }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90" aria-hidden>
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        strokeWidth="4"
        stroke={scuro ? 'var(--color-panna-200)' : 'rgb(255 255 255 / 0.2)'}
      />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        stroke="var(--color-oro-400)"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - quota)}
        className="transition-[stroke-dashoffset] duration-700"
      />
    </svg>
  );
}
