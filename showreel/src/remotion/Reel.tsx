import '@fontsource/inter/latin-800.css';
import { useEffect, useState } from 'react';
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { colpo } from '../reel/tempo';
import { Effetti } from '../three/reel/Effetti';
import { Luci } from '../three/reel/Oggetti';
import { Particelle } from '../three/reel/Particelle';
import { preloadReel } from '../three/reel/preloadReel';
import { Scie } from '../three/reel/Scie';
import { Sfondo } from '../three/reel/Sfondo';
import { Testo3D } from '../three/reel/Testo3D';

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
  const k = colpo(t);
  return (
    <AbsoluteFill style={{ background: '#030305' }}>
      {pronto && (
        <ThreeCanvas width={width} height={height} flat camera={{ fov: 40, position: [0, 0, 10], near: 0.1, far: 200 }} gl={{ antialias: false }}>
          <Sfondo t={t} colpo={k} aspect={width / height} />
          <Particelle t={t} colpo={k} />
          <Scie t={t} forza={0.8} />
          <Luci />
          <Testo3D testo="LUCA" size={1.2} position={[0, 0.6, 0]} rotation={[0.1, -0.35, 0]} />
          <Testo3D testo="400" size={1.6} colore="#FF4A1C" luce={1.2} position={[0, -1.4, 0]} />
          <Effetti colpo={k} />
        </ThreeCanvas>
      )}
    </AbsoluteFill>
  );
};
