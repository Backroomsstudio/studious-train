import { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, cancelRender, continueRender, delayRender, Html5Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { readiness } from '../core/readiness';
import { resolveSector } from '../core/sector';
import { buildTimeline } from '../core/timeline';
import { config } from '../data/presentationConfig';
import { storyboard16x9 } from '../data/storyboard';
import { Hud } from '../overlay/Hud';
import { Subtitles } from '../overlay/Subtitles';
import { Stage } from '../scenes/Stage';
import { preloadAll } from '../three/preload';
import { StageProvider } from '../three/StageContext';
import { useRemotionClip } from './useRemotionClip';
import { COLORI } from '../three/theme';

export type ShowreelProps = { settore?: string; bozza?: boolean; sottotitoli?: boolean };

const tl = buildTimeline(storyboard16x9);
const DISSOLVENZA_ENTRATA = 1;
const DISSOLVENZA_USCITA = 2;

export const Showreel = ({ settore, bozza = false, sottotitoli = true }: ShowreelProps) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const [handle] = useState(() => delayRender('Font e immagini'));
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    preloadAll(staticFile)
      .then(() => {
        setPronto(true);
        continueRender(handle);
      })
      .catch((e: unknown) => cancelRender(e));
  }, [handle]);
  const t = frame / fps;
  const scelta = resolveSector(settore);
  const daCompletare = useMemo(() => readiness(config, storyboard16x9).bloccanti.length > 0, []);
  const stage = { t, tl, settore: scelta, config, aspect: width / height, useClip: useRemotionClip };
  const fine = durationInFrames / fps;
  const { voce } = config.media;
  const musica = voce.file ? voce.musicaSotto : config.media.musica.volume;
  return (
    <AbsoluteFill style={{ background: COLORI.fondo }}>
      {pronto && (
        <ThreeCanvas width={width} height={height} flat camera={{ fov: 35, position: [0, 2, 12], near: 0.1, far: 120 }} gl={{ antialias: true }}>
          <StageProvider value={stage}>
            <Stage />
          </StageProvider>
        </ThreeCanvas>
      )}
      {sottotitoli && <Subtitles t={t} tl={tl} config={config} height={height} />}
      <Hud t={t} tl={tl} config={config} height={height} bozza={bozza || daCompletare} />
      <Html5Audio
        src={staticFile(config.media.musica.file)}
        volume={(f) =>
          interpolate(f / fps, [0, DISSOLVENZA_ENTRATA, fine - DISSOLVENZA_USCITA, fine], [0, musica, musica, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      {voce.file && <Html5Audio src={staticFile(voce.file)} volume={voce.volume} />}
    </AbsoluteFill>
  );
};
