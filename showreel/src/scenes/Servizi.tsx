import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { easeInOutCubic, lerp, range } from '../core/ease';
import { clipTime, storieInVideo, type Storia } from '../core/clips';
import { examplesFor, productFor } from '../core/sector';
import { fill } from '../data/presentationConfig';
import { appear, pop } from '../three/anim';
import { Callout, Card, Chip, Shadow } from '../three/kit';
import { Browser, Phone, PHONE, Screen, Tablet } from '../three/Devices';
import { getTexture } from '../three/preload';
import { Product } from '../three/Products';
import { usePage, useStage } from '../three/StageContext';
import { Txt } from '../three/Txt';
import { COLORI } from '../three/theme';
import { float, Header } from './common';

/** Pagina 6: siti web 3D e interattivi (0:40–0:47.5). */
export const Siti3D = () => {
  const { lt, settore, config: c } = usePage('siti-3d');
  const tx = c.testi.servizi.sito;
  const apri = appear(lt, 2.8, 1.3);
  const k = pop(lt, 0.3, 0.8);
  return (
    <group>
      <Header lt={lt} numero={tx.numero} titolo={tx.titolo} testo={examplesFor(settore, 'sito')} />
      <group position={[2.45, 2.4, -0.6]} rotation={[0, -0.1, 0]}>
        <Card w={6.0} h={3.9} k={k} color={COLORI.bianco}>
          <Browser w={6.0} h={3.9}>
            <group position={[-2.7, 1.05, 0]}>
              <Txt text="LUCA CAPPELLARI" font="mono" size={0.12} color={COLORI.grigio} opacity={k} />
              {[2.3, 1.7].map((w, i) => (
                <mesh key={w} position={[w / 2, -0.55 - i * 0.32, 0]}>
                  <planeGeometry args={[w * k, 0.18]} />
                  <meshBasicMaterial color={i === 0 ? COLORI.nero : '#CFCFCA'} toneMapped={false} />
                </mesh>
              ))}
              <Chip text="Scopri in 3D" size={0.18} bg={COLORI.firma} position={[0, -1.45, 0]} k={pop(lt, 1.4)} />
            </group>
          </Browser>
        </Card>
      </group>
      <Product
        kind={productFor(settore, 'sito')}
        spin={lt * 0.8}
        explode={apri}
        position={[2.9, 2.2 + float(lt), 0.9]}
        rotation={[0.35 - apri * 0.25, -0.6 + apri * 0.5, 0]}
        scale={k * 1.05}
      />
      <group position={[3.4, 0.45, 1.2]} rotation={[-Math.PI / 2, 0, lt * 0.6]}>
        <mesh scale={appear(lt, 1.5)}>
          <torusGeometry args={[1.5, 0.025, 8, 64, Math.PI * 1.2]} />
          <meshBasicMaterial color={COLORI.firma} toneMapped={false} />
        </mesh>
      </group>
      <Shadow w={4.5} d={2} position={[3.4, 0, 0.8]} opacity={0.3 * k} />
    </group>
  );
};

/**
 * Schermo di telefono con una storia vera: il fotogramma del momento, o il poster finché non c'è.
 * Poster e video li crea insieme `npm run assets`: senza poster il video non si chiede (schermo nero).
 */
const StoriaScreen = ({ storia, lt }: { storia: Storia; lt: number }) => {
  const { useClip } = useStage();
  const presente = Boolean(getTexture(storia.poster));
  const frame = useClip(presente ? storia.file : null, clipTime(lt, storia.da, storia.durata));
  const sw = PHONE.w - PHONE.bordo * 2;
  const sh = PHONE.h - PHONE.bordo * 2;
  if (frame) return <Screen texture={frame} w={sw} h={sh} />;
  if (getTexture(storia.poster)) return <Screen src={storia.poster} w={sw} h={sh} />;
  return (
    <mesh>
      <planeGeometry args={[sw, sh]} />
      <meshBasicMaterial color={COLORI.nero} toneMapped={false} />
    </mesh>
  );
};

/** Pagina 7: storie Instagram 3D in verticale, con tre storie vere dello studio (0:47.5–0:55). */
export const Storie = () => {
  const { lt, settore, config: c } = usePage('storie');
  const tx = c.testi.servizi.storie;
  const [sinistra, centro, destra] = storieInVideo(c.media);
  const k = pop(lt, 0.25, 0.8);
  const lati = [
    { storia: sinistra, x: 0.4, r: 0.38, d: 0.5 },
    { storia: destra, x: 5.2, r: -0.38, d: 0.7 },
  ];
  return (
    <group>
      <Header lt={lt} numero={tx.numero} titolo={tx.titolo} testo={examplesFor(settore, 'storie')} />
      {lati.map((p) => (
        <group key={p.storia.id} position={[p.x, 2.3 + float(lt, p.x), -1.4]} rotation={[0, p.r, 0]} scale={pop(lt, p.d, 0.8)}>
          <Phone>
            <StoriaScreen storia={p.storia} lt={lt} />
          </Phone>
        </group>
      ))}
      <group position={[2.8, 2.4 + float(lt), 0.2]} scale={[k, k, k]}>
        <Phone>
          <StoriaScreen storia={centro} lt={lt} />
        </Phone>
      </group>
      <Txt text={fill(c.testi.servizi.storieEtichetta, c)} font="mono" size={0.14} color={COLORI.grigio} align="center" position={[2.8, 5.05, 0.2]} opacity={appear(lt, 1.2)} uppercase />
      <Shadow w={7} d={1.6} position={[2.8, 0, 0]} opacity={0.25 * k} />
    </group>
  );
};

/** Pagina 8: presentazioni e cataloghi interattivi (0:55–1:02.5). */
export const Presentazioni = () => {
  const { lt, settore, config: c } = usePage('presentazioni');
  const tx = c.testi.servizi.presentazioni;
  const k = pop(lt, 0.25, 0.8);
  const nodi = tx.flusso;
  return (
    <group>
      <Header lt={lt} numero={tx.numero} titolo={tx.titolo} testo={examplesFor(settore, 'presentazioni')} testoY={-2.75} />
      <group position={[2.6, 2.3 + float(lt), 0]} rotation={[-0.08, -0.14, 0]} scale={[k, k, k]}>
        <Tablet>
          <mesh>
            <planeGeometry args={[5.32, 3.62]} />
            <meshBasicMaterial color={COLORI.fondo} toneMapped={false} />
          </mesh>
          <Txt text="Catalogo 2027" font="mono" size={0.13} color={COLORI.grigio} position={[-2.45, 1.6, 0.01]} uppercase />
          <Product kind={productFor(settore, 'presentazioni')} spin={lt * 0.7} position={[-1.75, 0.55, 0.45]} scale={0.5} />
          {nodi.map((n, i) => {
            const x = -1.75 + i * 1.75;
            const attivo = appear(lt, 1.2 + i * 1.1, 0.4);
            const finale = i === nodi.length - 1;
            return (
              <group key={n} position={[x, -0.85, 0.06]}>
                <Card w={1.5} h={0.8} d={0.08} r={0.12} color={finale && attivo > 0.5 ? COLORI.firma : COLORI.bianco} k={pop(lt, 0.9 + i * 1.1, 0.5)}>
                  <Txt text={n} size={0.17} weight={700} align="center" anchorY="middle" color={finale && attivo > 0.5 ? COLORI.bianco : COLORI.nero} />
                </Card>
                {i < nodi.length - 1 && (
                  <Callout points={[[0.78, 0, 0.06], [0.97, 0, 0.06]]} k={appear(lt, 1.6 + i * 1.1, 0.4)} color={COLORI.nero} width={2.5} />
                )}
              </group>
            );
          })}
        </Tablet>
      </group>
      <Shadow w={6} d={1.6} position={[2.6, 0, 0.3]} opacity={0.25 * k} />
    </group>
  );
};

const BLOCCHI = 14;
/** Pseudo-casuale con seme: stessa disposizione in ogni fotogramma e in ogni render. */
const seeded = (i: number, s: number) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Pagina 9: soluzioni su misura, blocchi che si montano (1:02.5–1:10). */
export const SuMisura = () => {
  const { lt, settore, config: c } = usePage('su-misura');
  const tx = c.testi.servizi.misura;
  const blocchi = useMemo(
    () =>
      Array.from({ length: BLOCCHI }, (_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return {
          da: [1 + seeded(i, 1) * 5.5, 0.6 + seeded(i, 2) * 4.2, -2 + seeded(i, 3) * 3] as const,
          rot: [seeded(i, 4) * 3, seeded(i, 5) * 3, seeded(i, 6) * 3] as const,
          a: [2.0 + col * 0.82 + (row % 2) * 0.41, 0.42 + row * 0.82, 0] as const,
          colore: i === 9 ? COLORI.firma : i === 4 ? COLORI.accento : i % 3 === 0 ? COLORI.nero : COLORI.bianco,
        };
      }),
    [],
  );
  return (
    <group>
      <Header lt={lt} numero={tx.numero} titolo={tx.titolo} testo={examplesFor(settore, 'misura')} />
      {blocchi.map((b, i) => {
        const k = easeInOutCubic(range(lt, 0.6 + i * 0.12, 2.6 + i * 0.12));
        const vis = appear(lt, 0.1 + i * 0.05, 0.5);
        return (
          <group
            key={i}
            position={[lerp(b.da[0], b.a[0], k), lerp(b.da[1], b.a[1], k) + float(lt, i) * (1 - k), lerp(b.da[2], b.a[2], k)]}
            rotation={[b.rot[0] * (1 - k), b.rot[1] * (1 - k), b.rot[2] * (1 - k)]}
            scale={vis}
          >
            <RoundedBox args={[0.78, 0.78, 0.78]} radius={0.08} smoothness={3}>
              <meshStandardMaterial color={b.colore} roughness={0.5} />
            </RoundedBox>
          </group>
        );
      })}
      <Shadow w={5} d={1.8} position={[3.4, 0, 0]} opacity={0.3 * appear(lt, 2.5)} />
    </group>
  );
};
