import { useEffect, useState } from 'react';
import * as THREE from 'three';
import type { ClipHook } from '../three/StageContext';
import { breveDi } from './media';

/**
 * Le storie nei telefoni della presentazione: il tratto breve incorporato gira in loop, muto.
 * Il secondo chiesto dalla scena non serve: il tratto parte già dal punto scelto (`da`).
 */
export const useHtmlClip: ClipHook = (src) => {
  const url = src ? breveDi(src) : undefined;
  const [tex, setTex] = useState<THREE.VideoTexture | null>(null);
  useEffect(() => {
    if (!url) return undefined;
    const video = document.createElement('video');
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = url;
    const texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
    const pronto = () => setTex(texture);
    video.addEventListener('loadeddata', pronto, { once: true });
    // Un video muto può partire da solo; se il browser rifiuta, resta il poster.
    video.play().catch(() => undefined);
    return () => {
      video.removeEventListener('loadeddata', pronto);
      video.pause();
      video.removeAttribute('src');
      video.load();
      texture.dispose();
      setTex(null);
    };
  }, [url]);
  return tex;
};
