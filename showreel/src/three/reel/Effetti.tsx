import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';

/** Bagliore morbido e vignettatura: niente grana, niente separazione dei colori. */
export const Effetti = () => (
  <EffectComposer multisampling={0} enableNormalPass={false}>
    <Bloom mipmapBlur intensity={0.95} luminanceThreshold={0.6} luminanceSmoothing={0.2} radius={0.7} />
    <Vignette offset={0.28} darkness={0.65} />
  </EffectComposer>
);
