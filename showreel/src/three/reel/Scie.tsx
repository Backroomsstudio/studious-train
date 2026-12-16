import { useMemo } from 'react';
import * as THREE from 'three';
import { TONI_REEL } from '../theme';

const QUANTE = 70;
const PROFONDITA = 46;

/** Scie di luce che corrono verso la camera: effetto tunnel nei passaggi veloci. */
export const Scie = ({ t, forza }: { t: number; forza: number }) => {
  const dati = useMemo(
    () =>
      Array.from({ length: QUANTE }, (_, i) => {
        const a = (i / QUANTE) * Math.PI * 2 + Math.sin(i * 12.9) * 0.3;
        return { a, r: 1.6 + ((i * 7) % 11) * 0.22, z0: ((i * 37) % PROFONDITA), lung: 2 + (i % 5) * 0.9, colore: i % 3 === 0 ? TONI_REEL.oroChiaro : i % 3 === 1 ? TONI_REEL.oro : '#ffffff' };
      }),
    [],
  );
  const mesh = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.025, 0.025, 1);
    const mat = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const m = new THREE.InstancedMesh(geo, mat, QUANTE);
    dati.forEach((d, i) => m.setColorAt(i, new THREE.Color(d.colore)));
    m.frustumCulled = false;
    return m;
  }, [dati]);
  const mat = mesh.material as THREE.MeshBasicMaterial;
  mat.opacity = forza;
  mesh.visible = forza > 0.01;
  const o = new THREE.Object3D();
  dati.forEach((d, i) => {
    const z = ((d.z0 + t * 26) % PROFONDITA) - PROFONDITA + 8;
    o.position.set(Math.cos(d.a) * d.r, Math.sin(d.a) * d.r, z);
    o.scale.set(1, 1, d.lung * (0.4 + forza * 1.6));
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
