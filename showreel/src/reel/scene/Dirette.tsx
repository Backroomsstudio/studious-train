import { easeInOutCubic, easeOutCubic, lerp, range } from '../../core/ease';
import { Chip } from '../../three/kit';
import { appear, pop } from '../../three/anim';
import { Lastra } from '../../three/reel/Oggetti';
import { Stella3D } from '../../three/reel/Oggetti';
import { COLORI } from '../../three/theme';
import { Txt } from '../../three/Txt';
import { CENTRO, Etichetta, galleggia, Immagine, type ScenaProps } from './comune';

const GRAFICHE = {
  battle: 'assets/dirette/battle-battle.jpg',
  gara: 'assets/dirette/gara-albero.jpg',
  regia: 'assets/dirette/regia.jpg',
  podcast: 'assets/dirette/podcast.jpg',
};

/** Grafica verticale della diretta (9:16) su una lastra luminosa. */
const Pannello = ({ src, w, bordo = COLORI.firma }: { src: string; w: number; bordo?: string }) => {
  const h = (w * 16) / 9;
  return (
    <Lastra w={w + 0.1} h={h + 0.1} bordo={bordo} luce={0.7}>
      <Immagine src={src} w={w} h={h} />
    </Lastra>
  );
};

/** Una sfida in diretta: la grafica arriva e al glitch trema. */
const Battle = ({ ml, t }: { ml: number; t: number }) => {
  const k = easeOutCubic(range(ml, 0, 0.5));
  const trema = ml > 0.3 && ml < 0.45 ? Math.sin(ml * 140) * 0.08 : 0;
  return (
    <group position={[trema, CENTRO + galleggia(t, 0), lerp(-12, 0, k)]} rotation={[0, lerp(-0.9, -0.12, k), 0]}>
      <Pannello src={GRAFICHE.battle} w={1.9} />
    </group>
  );
};

const BARRE = [
  { x: 0.55, alta: 1.1, a: 0.3 },
  { x: 1.1, alta: 1.75, a: 0.8 },
  { x: 1.65, alta: 0.75, a: 0.3 },
];

/** Gara a voti: la grafica a sinistra, le barre che salgono a tempo con i tic, la prima con la stella. */
const Gara = ({ ml, t }: { ml: number; t: number }) => {
  const entra = easeOutCubic(range(ml, 0, 0.4));
  const primo = pop(ml, 1.3, 0.4);
  return (
    <group>
      <group position={[-0.95 - (1 - entra) * 3, CENTRO + galleggia(t, 1), 0]} rotation={[0, 0.3, 0]}>
        <Pannello src={GRAFICHE.gara} w={1.65} bordo={COLORI.accento} />
      </group>
      {BARRE.map((b, i) => {
        const h = Math.max(0.02, b.alta * easeOutCubic(range(ml, b.a - 0.2, b.a + 0.35)) + (i === 1 ? primo * 0.35 : 0));
        const base = CENTRO - 1.0;
        return (
          <group key={b.x}>
            <mesh position={[b.x, base + h / 2, 0.3]}>
              <boxGeometry args={[0.38, h, 0.38]} />
              <meshStandardMaterial color={i === 1 ? COLORI.firma : '#3A3A48'} emissive={i === 1 ? COLORI.firma : '#000000'} emissiveIntensity={i === 1 ? 0.6 + primo : 0} metalness={0.3} roughness={0.35} toneMapped={false} />
            </mesh>
            <Txt text={`${[2, 1, 3][i]}°`} size={0.15} font="mono" color="#FFFFFF" align="center" anchorY="top" position={[b.x, base - 0.08, 0.5]} opacity={appear(ml, 0.2, 0.3)} />
          </group>
        );
      })}
      {primo > 0.001 && <Stella3D accesa={1} position={[1.1, CENTRO - 1.0 + 1.75 + 0.35 + 0.35, 0.4]} rotation={[0, t * 2, 0]} scale={primo * 0.9} />}
    </group>
  );
};

/** La regia: dal pannello di controllo si passa alla grafica del podcast. */
const Regia = ({ ml, t }: { ml: number; t: number }) => {
  const cambio = easeInOutCubic(range(ml, 0.85, 1.25));
  const tocco = range(ml, 0, 0.4);
  return (
    <group>
      <group position={[lerp(0, -2.6, cambio), CENTRO + galleggia(t, 2), lerp(0, -1.5, cambio)]} rotation={[-0.08, lerp(-0.18, 0.6, cambio), 0]}>
        <Lastra w={2.05} h={3.8} bordo={COLORI.firma} luce={0.7}>
          <Immagine src={GRAFICHE.regia} w={1.95} h={3.7} />
          {tocco > 0 && tocco < 1 && (
            <mesh position={[0.3, -0.6, 0.06]}>
              <ringGeometry args={[0.06 + tocco * 0.4, 0.1 + tocco * 0.42, 40]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={1 - tocco} toneMapped={false} />
            </mesh>
          )}
        </Lastra>
      </group>
      {cambio > 0 && (
        <group position={[lerp(3.5, 0.35, cambio), CENTRO + galleggia(t, 3), 0.2]} rotation={[0, lerp(-0.8, -0.15, cambio), 0]}>
          <Pannello src={GRAFICHE.podcast} w={2.05} bordo={COLORI.accento} />
        </group>
      )}
      <Chip text={cambio < 0.5 ? 'Regia' : 'Podcast in diretta'} size={0.2} bg={cambio < 0.5 ? COLORI.firma : COLORI.accento} dot="#FFFFFF" k={pop(ml, 0.1, 0.35)} position={[-1.5, CENTRO - 1.3, 1.5]} />
    </group>
  );
};

/** 44–50 s: grafiche e regia per le dirette TikTok. */
export const Dirette = ({ t, m, ml }: ScenaProps) => (
  <group>
    {m === 0 && <Etichetta testo="Dirette TikTok" k={appear(ml, 0, 0.3)} />}
    {m === 0 && <Battle ml={ml} t={t} />}
    {m === 1 && <Gara ml={ml} t={t} />}
    {m === 2 && <Regia ml={ml} t={t} />}
  </group>
);
