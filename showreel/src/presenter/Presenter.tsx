import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Canvas } from '@react-three/fiber';
import { readiness } from '../core/readiness';
import { resolveSector } from '../core/sector';
import { stationsOf } from '../core/stations';
import { buildTimeline } from '../core/timeline';
import { config, fill } from '../data/presentationConfig';
import { storyboard16x9 } from '../data/storyboard';
import { Hud } from '../overlay/Hud';
import { Subtitles } from '../overlay/Subtitles';
import { Stage } from '../scenes/Stage';
import { preloadAll } from '../three/preload';
import { StageProvider } from '../three/StageContext';
import { COLORI } from '../three/theme';
import { Galleria } from './Galleria';
import { resolveIncorporato } from './media';
import { useHtmlClip } from './useHtmlClip';
import { usePlayhead } from './usePlayhead';

const tl = buildTimeline(storyboard16x9);
const stations = stationsOf(tl);
const bozza = readiness(config, storyboard16x9).bloccanti.length > 0;
/** Spostamento minimo, in px, perché un trascinamento conti come swipe. */
const SWIPE = 50;

const mono = '"IBM Plex Mono", monospace';

const useFinestra = () => {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
};

const schermoIntero = () => {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.().catch(() => undefined);
};

/** La presentazione: stesse scene del video, una pagina alla volta. */
const Presentazione = () => {
  const { w, h } = useFinestra();
  const { p, respiro, avanti, indietro, vai } = usePlayhead(stations);
  const [sottotitoli, setSottotitoli] = useState(false);
  const [galleria, setGalleria] = useState(false);
  const settore = useMemo(() => resolveSector(new URLSearchParams(window.location.search).get('settore')), []);
  const tocco = useRef<{ x: number; y: number } | null>(null);
  const pagina = stations[p.stazione - 1].pagina;
  const etichettaStorie = fill(config.testi.servizi.storieEtichetta, config);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (galleria) {
        if (e.key === 'Escape' || e.key === 'g' || e.key === 'G') setGalleria(false);
        return;
      }
      if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) avanti();
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) indietro();
      else if (e.key === 'Home') vai(1);
      else if (e.key === 'End') vai(stations.length);
      else if (e.key === 's' || e.key === 'S') setSottotitoli((v) => !v);
      else if (e.key === 'f' || e.key === 'F') schermoIntero();
      else if ((e.key === 'g' || e.key === 'G') && pagina === 'storie') setGalleria(true);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [avanti, indietro, vai, galleria, pagina]);

  // Scala di HUD e sottotitoli: come un quadro 16:9 che sta nella finestra.
  const scala = Math.min(h, (w * 9) / 16);
  const stage = { t: p.t, tl, settore, config, aspect: w / h, useClip: useHtmlClip, respiro };
  const ui = (e: { stopPropagation: () => void }) => e.stopPropagation();
  const puntino = (attivo: boolean): CSSProperties => ({
    width: attivo ? 22 : 8,
    height: 8,
    borderRadius: 4,
    border: 'none',
    padding: 0,
    background: attivo ? COLORI.firma : 'rgba(11,11,12,0.25)',
    cursor: 'pointer',
    transition: 'width 0.3s',
  });

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: COLORI.fondo, touchAction: 'none', userSelect: 'none' }}
      onPointerDown={(e) => {
        tocco.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const da = tocco.current;
        tocco.current = null;
        if (!da) return;
        const dx = e.clientX - da.x;
        const dy = e.clientY - da.y;
        if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? avanti : indietro)();
        else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) avanti();
      }}
    >
      <Canvas flat dpr={[1, 2]} gl={{ antialias: true }} camera={{ fov: 35, near: 0.1, far: 120, position: [0, 2, 12] }} style={{ position: 'absolute', inset: 0 }}>
        <StageProvider value={stage}>
          <Stage />
        </StageProvider>
      </Canvas>
      {sottotitoli && <Subtitles t={p.t} tl={tl} config={config} height={scala} />}
      <Hud t={p.t} tl={tl} config={config} height={scala} bozza={bozza} />
      {pagina === 'storie' && !galleria && (
        <button
          type="button"
          onPointerDown={ui}
          onPointerUp={ui}
          onClick={() => setGalleria(true)}
          style={{ position: 'absolute', right: 28, bottom: 64, fontFamily: mono, fontSize: 14, letterSpacing: 1.5, textTransform: 'uppercase', padding: '12px 20px', borderRadius: 999, border: 'none', background: COLORI.nero, color: COLORI.bianco, cursor: 'pointer' }}
        >
          Guarda le storie
        </button>
      )}
      <nav
        aria-label="Pagine"
        onPointerDown={ui}
        onPointerUp={ui}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 22, display: 'flex', justifyContent: 'center', gap: 8 }}
      >
        {stations.map((s) => (
          <button key={s.numero} type="button" aria-label={`Pagina ${s.numero}`} onClick={() => vai(s.numero)} style={puntino(s.numero === p.stazione)} />
        ))}
      </nav>
      {galleria && <Galleria storie={config.media.storie} etichetta={etichettaStorie} onChiudi={() => setGalleria(false)} />}
    </div>
  );
};

/** Carica font e immagini, poi monta la presentazione. */
export const Presenter = () => {
  const [stato, setStato] = useState<'carico' | 'pronto' | string>('carico');
  useEffect(() => {
    preloadAll(resolveIncorporato)
      .then(() => setStato('pronto'))
      .catch((e: unknown) => setStato(e instanceof Error ? e.message : 'Errore di caricamento'));
  }, []);
  if (stato === 'pronto') return <Presentazione />;
  return (
    <div style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', background: COLORI.fondo, fontFamily: mono, fontSize: 14, letterSpacing: 2, color: COLORI.nero, textTransform: 'uppercase' }}>
      {stato === 'carico' ? 'Carico…' : stato}
    </div>
  );
};
