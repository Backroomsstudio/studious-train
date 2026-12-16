import { useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { cameraAt, STATION_GAP, VFOV } from '../core/camera';
import { PAGINE } from '../data/storyboard';
import { useStage } from './StageContext';
import { COLORI } from './theme';

/** Ambiente di riflessi generato in locale: niente file scaricati, stesso risultato in ogni render. */
const LocalEnvironment = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const envMap = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return tex;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = envMap;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      envMap.dispose();
    };
  }, [scene, envMap]);
  return null;
};

/** Ampiezza e tempi del leggero movimento in pausa. */
const RESPIRO = { x: 0.16, y: 0.05, entrata: 1.5 };

/** Camera guidata dal tempo: la posa si calcola prima di ogni fotogramma. In pausa ondeggia appena. */
export const CameraRig = () => {
  const { t, tl, aspect, respiro = 0 } = useStage();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const { pos, target } = cameraAt(tl, t, aspect);
    const k = Math.min(1, respiro / RESPIRO.entrata);
    camera.fov = VFOV;
    camera.near = 0.1;
    camera.far = 120;
    camera.position.set(pos[0] + Math.sin(respiro * 0.35) * RESPIRO.x * k, pos[1] + Math.sin(respiro * 0.5) * RESPIRO.y * k, pos[2]);
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [t, tl, aspect, respiro, camera]);
  return null;
};

const LUNGHEZZA = (PAGINE.length + 2) * STATION_GAP;

/** Luci, fondo, nebbia, pavimento e la linea del colore firma che unisce le pagine. */
export const World = () => (
  <>
    <color attach="background" args={[COLORI.fondo]} />
    <fog attach="fog" args={[COLORI.fondo, 24, 46]} />
    <LocalEnvironment />
    <ambientLight intensity={1.1} />
    <hemisphereLight args={['#ffffff', '#d9d6cf', 0.9]} />
    <directionalLight position={[6, 12, 9]} intensity={2.0} />
    <directionalLight position={[-8, 5, 6]} intensity={0.6} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LUNGHEZZA / 2 - STATION_GAP * 1.5, 0, 0]}>
      <planeGeometry args={[LUNGHEZZA + 40, 80]} />
      <meshBasicMaterial color={COLORI.pavimento} toneMapped={false} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LUNGHEZZA / 2 - STATION_GAP * 1.5, 0.003, 2.6]}>
      <planeGeometry args={[LUNGHEZZA, 0.07]} />
      <meshBasicMaterial color={COLORI.firma} toneMapped={false} />
    </mesh>
  </>
);
