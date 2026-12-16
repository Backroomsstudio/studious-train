import { easeInOutCubic, easeOutCubic, lerp, range } from '../../core/ease';
import { config } from '../../data/presentationConfig';
import { Chip } from '../../three/kit';
import { appear, pop } from '../../three/anim';
import { COLORI } from '../../three/theme';
import { Txt } from '../../three/Txt';
import { CENTRO, galleggia, StoriaClip, Telefono, type ScenaProps } from './comune';

const storia = (id: string) => {
  const s = config.media.storie.find((x) => x.id === id);
  if (!s) throw new Error(`Storia non trovata: ${id}`);
  return s;
};

const SINISTRA = storia('dove-siamo');
const CENTRALE = storia('lo-studio');
const DESTRA = storia('servizi');

type Posa = { x: number; y: number; z: number; ry: number; s: number };

/** Dove sta ognuno dei tre telefoni nei primi tre momenti. */
const pose = (lt: number): [Posa, Posa, Posa] => {
  const arrivo = easeOutCubic(range(lt, 0, 0.5));
  const lati = easeOutCubic(range(lt, 0.3, 0.75));
  const vicino = easeInOutCubic(range(lt, 2, 2.45));
  const fuori = easeInOutCubic(range(lt, 4, 4.4));
  const centro: Posa = { x: lerp(0, -4.5, fuori), y: lerp(CENTRO, 0.8, vicino), z: lerp(-15, 0, arrivo), ry: lerp(0, -0.6, fuori), s: lerp(0.72, 0.92, vicino) };
  const sinistra: Posa = {
    x: lerp(lerp(-5, -1.32, lati), -6, vicino) + lerp(0, 6, fuori),
    y: lerp(CENTRO, 0.8, fuori),
    z: lerp(-1, 0, fuori),
    ry: lerp(0.42, 0.12, fuori),
    s: lerp(0.6, 0.92, fuori),
  };
  const destra: Posa = { x: lerp(lerp(5, 1.32, lati), 6, vicino), y: CENTRO, z: -1, ry: -0.42, s: 0.6 };
  return [sinistra, centro, destra];
};

/** Due segnaposto che compaiono accanto alla storia «Dove siamo», uniti da un tratto. */
const Percorso = ({ ml }: { ml: number }) => {
  const a = pop(ml, 0.2, 0.4);
  const b = pop(ml, 0.9, 0.4);
  const tratto = range(ml, 0.35, 0.9);
  const Pin = ({ k, y }: { k: number; y: number }) =>
    k <= 0.001 ? null : (
      <group position={[1.5, y, 1]} scale={k}>
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.15, 24, 24]} />
          <meshStandardMaterial color={COLORI.firma} emissive={COLORI.firma} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.1, 0.25, 20]} />
          <meshStandardMaterial color={COLORI.firma} emissive={COLORI.firma} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>
    );
  return (
    <group>
      <Pin k={a} y={CENTRO + 1.0} />
      {tratto > 0 && (
        <mesh position={[1.5, CENTRO + 0.85 - tratto * 0.65, 1]} scale={[1, tratto, 1]}>
          <boxGeometry args={[0.03, 1.3, 0.03]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
      )}
      <Pin k={b} y={CENTRO - 0.55} />
    </group>
  );
};

const GRIGLIA = config.media.storie;

/** Le sei storie in griglia: arrivano da direzioni diverse e si fermano al colpo. */
const Griglia = ({ ml, useClip }: { ml: number; useClip: ScenaProps['useClip'] }) => (
  <group>
    {GRIGLIA.map((s, i) => {
      const col = i % 3;
      const riga = Math.floor(i / 3);
      const k = easeOutCubic(range(ml, i * 0.08, 0.6));
      const colpo = Math.exp(-Math.max(0, ml - 0.6) * 10) * (ml >= 0.6 ? 0.08 : 0);
      const da = [(col - 1) * 5, (1 - riga * 2) * 6, -8];
      return (
        <group key={s.id} position={[lerp(da[0], (col - 1) * 1.25, k), lerp(da[1], CENTRO + 0.95 - riga * 1.9, k), lerp(da[2], 0, k)]} rotation={[0, (1 - k) * (col - 1) * 0.8, 0]} scale={0.36 * (1 + colpo)}>
          <Telefono luce={0.35} alone={i % 2 ? COLORI.accento : COLORI.firma}>
            <StoriaClip storia={s} lt={ml} useClip={useClip} />
          </Telefono>
          <Txt text={s.titolo} size={0.26} font="mono" color="#FFFFFF" align="center" anchorY="top" uppercase tracking={0.06} position={[0, -2.35, 0]} opacity={appear(ml, 0.6, 0.3)} />
        </group>
      );
    })}
  </group>
);

/** 20–28 s: storie Instagram 3D vere dello studio, due da vicino, poi tutte e sei. */
export const Storie = ({ t, lt, m, ml, useClip }: ScenaProps) => {
  if (m === 3) return <Griglia ml={ml} useClip={useClip} />;
  const [sx, cx, dx] = pose(lt);
  const telefoni = [
    { posa: sx, s: SINISTRA, alone: COLORI.accento, visibile: m !== 1 },
    { posa: dx, s: DESTRA, alone: COLORI.accento, visibile: m === 0 },
    { posa: cx, s: CENTRALE, alone: COLORI.firma, visibile: m !== 2 },
  ];
  return (
    <group>
      {telefoni
        .filter((p) => p.visibile)
        .map((p, i) => (
          <group key={p.s.id} position={[p.posa.x, p.posa.y + galleggia(t, i * 2, 0.04), p.posa.z]} rotation={[0, p.posa.ry, 0]} scale={p.posa.s}>
            <Telefono alone={p.alone}>
              <StoriaClip storia={p.s} lt={lt} useClip={useClip} />
            </Telefono>
          </group>
        ))}
      {m === 1 && <Chip text="Lo studio" size={0.2} bg={COLORI.firma} k={pop(ml, 0.15, 0.4)} position={[-1.5, CENTRO - 1.25, 1.5]} />}
      {m === 2 && <Chip text="Dove siamo" size={0.2} bg={COLORI.firma} k={pop(ml, 0.15, 0.4)} position={[-1.5, CENTRO - 1.25, 1.5]} />}
      {m === 2 && <Percorso ml={ml} />}
    </group>
  );
};
