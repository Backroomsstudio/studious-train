import { useCallback, useEffect, useRef, useState } from 'react';
import { avanti, indietro, inPausa, tick, vaiA, type Playhead } from '../core/playhead';
import { parseHash, type Station } from '../core/stations';

const hashDi = (n: number): string => `#s${n}`;

/**
 * Il tempo della presentazione: riproduce la pagina corrente e si ferma alla sua fine.
 * `respiro` conta i secondi di pausa (per il leggero movimento della camera).
 * La pagina corrente resta nell'hash (#s1…#s12), così un ricarico riparte da lì.
 */
export const usePlayhead = (stations: readonly Station[]) => {
  const [p, setP] = useState<Playhead>(() => vaiA(stations, parseHash(window.location.hash, stations.length)));
  const [respiro, setRespiro] = useState(0);
  const ultimo = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const loop = (ora: number) => {
      const dt = ultimo.current === null ? 0 : Math.min(0.1, (ora - ultimo.current) / 1000);
      ultimo.current = ora;
      setP((prima) => tick(prima, dt, stations));
      setRespiro((r) => r + dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [stations]);

  const pausa = inPausa(p, stations);
  useEffect(() => {
    if (!pausa) setRespiro(0);
  }, [pausa, p.t]);

  useEffect(() => {
    if (window.location.hash !== hashDi(p.stazione)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hashDi(p.stazione)}`);
    }
  }, [p.stazione]);

  useEffect(() => {
    const daHash = () => setP(vaiA(stations, parseHash(window.location.hash, stations.length)));
    window.addEventListener('hashchange', daHash);
    return () => window.removeEventListener('hashchange', daHash);
  }, [stations]);

  return {
    p,
    respiro: pausa ? respiro : 0,
    avanti: useCallback(() => setP((x) => avanti(x, stations)), [stations]),
    indietro: useCallback(() => setP((x) => indietro(x, stations)), [stations]),
    vai: useCallback((n: number) => setP(vaiA(stations, n)), [stations]),
  };
};
