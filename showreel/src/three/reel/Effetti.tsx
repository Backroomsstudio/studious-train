import { useMemo } from 'react';
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

/** Separazione dei colori a riposo e al massimo del colpo di un taglio. */
const ABERRAZIONE = { riposo: 0.0006, colpo: 0.009 };

/** Bagliore, separazione dei colori pilotata dai tagli, grana e vignettatura. */
export const Effetti = ({ colpo }: { colpo: number }) => {
  const offset = useMemo(() => new THREE.Vector2(), []);
  const k = ABERRAZIONE.riposo + ABERRAZIONE.colpo * colpo;
  offset.set(k, k * 0.6);
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={1.15} luminanceThreshold={0.55} luminanceSmoothing={0.2} radius={0.75} />
      <ChromaticAberration offset={offset} radialModulation={false} modulationOffset={0} />
      <Noise premultiply opacity={0.32} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette offset={0.28} darkness={0.7} />
    </EffectComposer>
  );
};
