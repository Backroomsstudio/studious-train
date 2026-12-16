import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';
import { COLORI, TONI_REEL } from '../theme';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

const forma5Punte = (): THREE.Shape => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.5 : 0.21;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
};

/** Stella estrusa: spenta è grafite, accesa è oro che brilla. */
export const Stella3D = ({ accesa, ...group }: GroupProps & { accesa: number }) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(forma5Punte(), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3 });
    g.center();
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const colore = new THREE.Color(COLORI.grafite).lerp(new THREE.Color(COLORI.oro), accesa);
  return (
    <group {...group}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={colore} emissive={COLORI.oro} emissiveIntensity={accesa * 0.9} metalness={0.7} roughness={0.25} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Lastra di vetro scuro con bordo luminoso: base per schede, notifiche e numeri. */
export const Lastra = ({ w, h, bordo = TONI_REEL.oro, luce = 0.6, children, ...group }: GroupProps & { w: number; h: number; bordo?: string; luce?: number; children?: React.ReactNode }) => (
  <group {...group}>
    <RoundedBox args={[w, h, 0.06]} radius={Math.min(0.18, h / 4)} smoothness={4}>
      <meshStandardMaterial color={TONI_REEL.nero} metalness={0.3} roughness={0.35} transparent opacity={0.88} />
    </RoundedBox>
    <mesh position={[0, 0, -0.035]}>
      <planeGeometry args={[w + 0.05, h + 0.05]} />
      <meshBasicMaterial color={bordo} transparent opacity={luce} toneMapped={false} />
    </mesh>
    <group position={[0, 0, 0.04]}>{children}</group>
  </group>
);

/** Casella di calendario: si gira e cambia colore. */
export const Casella = ({ colore, giro = 0, luce = 0, ...group }: GroupProps & { colore: string; giro?: number; luce?: number }) => (
  <group {...group} rotation={[giro * Math.PI, 0, 0]}>
    <RoundedBox args={[0.5, 0.5, 0.08]} radius={0.08} smoothness={3}>
      <meshStandardMaterial color={colore} emissive={colore} emissiveIntensity={luce} metalness={0.2} roughness={0.4} toneMapped={false} />
    </RoundedBox>
  </group>
);

/** Luci della scena: chiave bianca e due controluci neutre, così bianco e oro restano puliti. */
export const Luci = () => (
  <>
    <ambientLight intensity={0.45} />
    <directionalLight position={[3, 5, 8]} intensity={1.6} />
    <pointLight position={[-4, 3, 2]} intensity={26} color={TONI_REEL.avorio} />
    <pointLight position={[4, -3, 2]} intensity={18} color="#FFFFFF" />
  </>
);
