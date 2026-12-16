import '@fontsource/inter/latin-800.css';
import { useEffect, useState } from 'react';
import { AbsoluteFill, cancelRender, continueRender, delayRender, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { config } from '../data/presentationConfig';
import { codaSuoni, VOLUME_SFX, volumeMusica } from '../reel/audio';
import { Hud, Lampi } from '../reel/Hud';
import { MUSICA_DA } from '../reel/reel';
import { Regia } from '../reel/scene/Regia';
import { Sottotitoli } from '../reel/Sottotitoli';
import { colpo } from '../reel/tempo';
import { Effetti } from '../three/reel/Effetti';
import { preloadReel } from '../three/reel/preloadReel';
import { useRemotionClip } from './useRemotionClip';

/** Secondi riservati a ogni effetto sonoro: il più lungo dura 1,4 s. */
const DURATA_SFX = 1.6;
const SUONI = codaSuoni();

/** Musica tagliata dal punto in cui entra piena, ed effetti sonori al loro fotogramma. */
const Audio = ({ fps }: { fps: number }) => (
  <>
    <Html5Audio src={staticFile(config.media.musica.file)} trimBefore={Math.round(MUSICA_DA * fps)} volume={(f) => volumeMusica(f / fps)} />
    {SUONI.map((s, i) => (
      <Sequence key={`${s.id}-${i}`} from={Math.round(s.da * fps)} durationInFrames={Math.round(DURATA_SFX * fps)} layout="none">
        <Html5Audio src={staticFile(`assets/sfx/${s.id}.wav`)} volume={VOLUME_SFX[s.id]} />
      </Sequence>
    ))}
  </>
);

/** Reel verticale 9:16: 30 momenti da 2 secondi (vedi src/reel/reel.ts). */
export const Reel = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender('Risorse del reel'));
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    preloadReel(staticFile)
      .then(() => {
        setPronto(true);
        continueRender(handle);
      })
      .catch((e: unknown) => cancelRender(e));
  }, [handle]);
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: '#030305' }}>
      {pronto && (
        <>
          <ThreeCanvas width={width} height={height} flat camera={{ fov: 40, position: [0, 0, 10], near: 0.1, far: 200 }} gl={{ antialias: false }}>
            <Regia t={t} aspect={width / height} useClip={useRemotionClip} />
            <Effetti colpo={colpo(t)} />
          </ThreeCanvas>
          <Lampi t={t} />
          <Hud t={t} />
          <Sottotitoli t={t} />
        </>
      )}
      <Audio fps={fps} />
    </AbsoluteFill>
  );
};
