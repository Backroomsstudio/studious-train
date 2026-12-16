import { fill } from '../data/presentationConfig';
import { appear, pop } from '../three/anim';
import { Card, Chip, chipWidth, Kinetic, Shadow } from '../three/kit';
import { Screen } from '../three/Devices';
import { usePage } from '../three/StageContext';
import { Txt } from '../three/Txt';
import { COLORI } from '../three/theme';
import { COL_X, float, Stars, TOP_Y } from './common';

/** Pagina 1: nome, età, Vicenza, ruolo e premessa (0:00–0:15). */
export const Identita = () => {
  const { lt, bt, t, config: c } = usePage('chi-sono');
  const tx = c.testi.chiSono;
  const esce = appear(bt('premessa'), 0, 0.7);
  const pin = pop(lt, 0.7, 0.6);
  const onda = (lt % 2.2) / 2.2;
  let x = 0;
  const ruoli = tx.ruoli.map((r) => {
    const item = { r, x };
    x += chipWidth(r, 0.26) + 0.2;
    return item;
  });
  return (
    <group>
      {esce < 0.99 && <group position={[-4.6, 4.3 + esce * 9, 0]}>
        <Kinetic lines={tx.titolo} size={0.86} t={lt} t0={0.15} uppercase colors={[COLORI.nero, COLORI.nero]} />
        <Txt text={fill(tx.etaCitta, c)} size={0.42} weight={700} color={COLORI.firma} position={[0, -2.25, 0]} opacity={appear(lt, 1.2)} />
        {ruoli.map(({ r, x: rx }, i) => (
          <Chip key={r} text={r} size={0.26} position={[rx, -3.15, 0]} k={pop(bt('ruolo'), 0.2 + i * 0.25)} />
        ))}
        <Txt text={tx.sottotitolo} size={0.3} color={COLORI.grafite} position={[0, -3.75, 0]} opacity={appear(bt('ruolo'), 0.9) * (1 - esce)} />
      </group>}
      <group position={[2.9, 0, 0.6]} scale={[pin, pin, pin]}>
        <group position={[0, -0.1 + float(t) * 1.5, 0]}>
          <mesh position={[0, 1.25, 0]}>
            <sphereGeometry args={[0.34, 32, 32]} />
            <meshStandardMaterial color={COLORI.firma} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.66, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.3, 0.9, 32]} />
            <meshStandardMaterial color={COLORI.firma} roughness={0.35} />
          </mesh>
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[0.4 + onda * 1.1, 0.4 + onda * 1.1, 1]}>
          <ringGeometry args={[0.9, 1, 48]} />
          <meshBasicMaterial color={COLORI.firma} transparent opacity={0.6 * (1 - onda)} toneMapped={false} />
        </mesh>
      </group>
      <Kinetic
        lines={tx.premessa.titolo}
        size={0.66}
        maxWidth={10.5}
        t={bt('premessa')}
        t0={0.25}
        stagger={0.08}
        colors={[COLORI.nero, COLORI.firma]}
        position={[-5.6, 3.9, 0.4]}
      />
    </group>
  );
};

/** Pagina 2: lo studio, con foto vere e voto Google (0:15–0:20). */
export const Studio = () => {
  const { lt, config: c } = usePage('studio');
  const tx = c.testi.studio;
  const foto = c.media.fotoStudio;
  return (
    <group>
      <group position={[COL_X, TOP_Y, 0]}>
        <Txt text={tx.titolo} font="display" size={0.5} maxWidth={5.6} maxLines={2} minSize={0.38} opacity={appear(lt, 0.1)} />
        <Chip text={fill(tx.etichetta, c).toUpperCase()} font="mono" size={0.17} position={[0, -1.6, 0]} k={pop(lt, 0.7)} />
        <Txt text={c.studio.recensioni.voto} font="display" size={1.05} position={[0, -2.45, 0]} opacity={appear(lt, 1.0)} />
        <Stars lt={lt} t0={1.2} size={0.17} position={[2.35, -2.85, 0]} />
        <Txt text={fill(tx.voto, c).replace(`${c.studio.recensioni.voto} `, '')} size={0.28} color={COLORI.grafite} position={[2.4, -3.2, 0]} opacity={appear(lt, 1.5)} />
      </group>
      {foto.map((src, i) => {
        const k = pop(lt, 0.3 + i * 0.22, 0.7);
        return (
          <group key={src} position={[0.35 + i * 2.5, 2.35 + float(lt, i), -0.2 + i * 0.25]} rotation={[0, -0.18 + i * 0.12, (i - 1) * 0.03]}>
            <Card w={2.45} h={3.02} color={COLORI.bianco} k={k}>
              <Screen src={src} w={2.29} h={2.86} />
            </Card>
          </group>
        );
      })}
      <Shadow w={8} d={1.6} position={[2.9, 0, 0.3]} opacity={0.25 * appear(lt, 0.3)} />
    </group>
  );
};
