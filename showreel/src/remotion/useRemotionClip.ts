import { useEffect, useLayoutEffect, useState } from 'react';
import { getRemotionEnvironment, staticFile, useDelayRender } from 'remotion';
import { NoReactInternals } from 'remotion/no-react';
import * as THREE from 'three';
import type { ClipHook } from '../three/StageContext';

/**
 * Fotogrammi esatti delle storie durante il render: ogni istante chiede al renderer
 * il fotogramma `time` del video e il render aspetta finché non è arrivato.
 * Il tempo lo decide la scena (vedi `clipTime`), non la posizione nel filmato, per questo
 * si usa l'indirizzo dei fotogrammi del renderer invece di `useOffthreadVideoTexture`.
 * In anteprima (Remotion Studio) restituisce null: si vede il poster.
 */
export const useRemotionClip: ClipHook = (src, time) => {
  const url = src && getRemotionEnvironment().isRendering
    ? NoReactInternals.getOffthreadVideoSource({ src: staticFile(src), currentTime: time, transparent: false, toneMapped: true })
    : null;
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();

  useLayoutEffect(() => {
    if (!url) return undefined;
    const handle = delayRender(`Fotogramma di ${src} a ${time.toFixed(2)} s`);
    let chiuso = false;
    new THREE.TextureLoader()
      .loadAsync(url)
      .then((nuova) => {
        if (chiuso) {
          nuova.dispose();
          return;
        }
        nuova.colorSpace = THREE.SRGBColorSpace;
        setTex(nuova);
        continueRender(handle);
      })
      .catch((e: unknown) => cancelRender(e));
    return () => {
      chiuso = true;
      continueRender(handle);
    };
    // `time` è già dentro `url`.
  }, [url, src, delayRender, continueRender, cancelRender]);

  // Il fotogramma precedente si libera quando arriva il nuovo, e l'ultimo all'uscita.
  useEffect(() => () => tex?.dispose(), [tex]);
  return tex;
};
