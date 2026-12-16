import { useEffect, useMemo } from 'react';
import type { ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';
import { formeTesto } from './font3d';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

export type Testo3DProps = GroupProps & {
  testo: string;
  /** Altezza di un em in unità del mondo. */
  size: number;
  profondita?: number;
  colore?: string;
  /** Quanto brilla (passa nel bagliore sopra 1). */
  luce?: number;
  metallo?: number;
  /** Larghezza massima in unità del mondo: se il testo è più largo, si rimpicciolisce. */
  larghezza?: number;
};

/** Testo estruso con smusso, centrato sull'origine. */
export const Testo3D = ({ testo, size, profondita = 0.25, colore = '#ffffff', luce = 0.4, metallo = 0.6, larghezza, ...group }: Testo3DProps) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(formeTesto(testo), {
      depth: profondita / size,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 6,
    });
    g.computeBoundingBox();
    const c = new THREE.Vector3();
    g.boundingBox?.getCenter(c);
    g.translate(-c.x, -c.y, -c.z);
    return g;
  }, [testo, profondita, size]);
  useEffect(() => () => geo.dispose(), [geo]);
  const largo = geo.boundingBox ? geo.boundingBox.max.x - geo.boundingBox.min.x : 0;
  const scala = larghezza && largo * size > larghezza ? larghezza / largo : size;
  return (
    <group {...group}>
      <mesh geometry={geo} scale={scala}>
        <meshStandardMaterial color={colore} emissive={colore} emissiveIntensity={luce} metalness={metallo} roughness={0.28} toneMapped={false} />
      </mesh>
    </group>
  );
};
