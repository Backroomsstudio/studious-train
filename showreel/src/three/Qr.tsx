import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import QRCode from 'qrcode';
import type { ThreeElements } from '@react-three/fiber';
import { COLORI } from './theme';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

const MODULO_PX = 16;

/** QR disegnato in modo sincrono dalla matrice: identico in ogni fotogramma. */
export const Qr = ({ value, size, ...group }: GroupProps & { value: string; size: number }) => {
  const texture = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const n = qr.modules.size;
    const quiet = 2;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = (n + quiet * 2) * MODULO_PX;
    const c = canvas.getContext('2d')!;
    c.fillStyle = COLORI.bianco;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = COLORI.nero;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (qr.modules.get(y, x)) c.fillRect((x + quiet) * MODULO_PX, (y + quiet) * MODULO_PX, MODULO_PX, MODULO_PX);
    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [value]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group {...group}>
      <mesh>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
};
