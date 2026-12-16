import { fill } from '../data/presentationConfig';
import { appear, pop } from '../three/anim';
import { Callout, Card, Shadow } from '../three/kit';
import { Qr } from '../three/Qr';
import { usePage } from '../three/StageContext';
import { Txt } from '../three/Txt';
import { COLORI } from '../three/theme';
import { COL_X, float, TOP_Y } from './common';

const X3 = [-3.9, 0, 3.9];

/** Pagina 10: valore, tre colonne che salgono (1:10–1:17). */
export const Valore = () => {
  const { lt, config: c } = usePage('valore');
  const tx = c.testi.valore;
  const colori = [COLORI.nero, COLORI.firma, COLORI.accento];
  const altezze = [2.5, 3.05, 3.6];
  return (
    <group>
      {tx.pilastri.map((p, i) => {
        const k = appear(lt, 0.3 + i * 0.35, 1.0);
        const h = altezze[i];
        return (
          <group key={p.titolo} position={[X3[i], 0, 0]}>
            <mesh position={[0, (h * k) / 2, 0]} scale={[1, Math.max(0.001, k), 1]}>
              <boxGeometry args={[3.3, h, 0.6]} />
              <meshStandardMaterial color={colori[i]} roughness={0.5} />
            </mesh>
            <group position={[-1.42, h * k - 0.3, 0.31]}>
              <Txt text={p.titolo} font="display" size={0.34} maxWidth={2.9} maxLines={1} color={COLORI.bianco} opacity={appear(lt, 0.8 + i * 0.35)} />
              <Txt text={p.testo} size={0.22} maxWidth={2.85} color={COLORI.bianco} position={[0, -0.62, 0]} opacity={appear(lt, 1.1 + i * 0.35)} />
            </group>
          </group>
        );
      })}
      <Txt text={tx.chiusa} font="display" size={0.42} maxWidth={12} align="center" position={[0, 4.75, 0]} opacity={appear(lt, 2.6, 0.8)} />
      <Shadow w={13} d={1.6} position={[0, 0, 0.4]} opacity={0.25} />
    </group>
  );
};

/** Pagina 11: come lavoro, tre passi lungo una linea (1:17–1:24). */
export const Processo = () => {
  const { lt, config: c } = usePage('processo');
  const passi = c.testi.processo.passi;
  const linea = appear(lt, 0.4, 3.4);
  const xDot = -3.9 + 7.8 * linea;
  return (
    <group>
      <Callout points={[[-3.9, 0.03, 1.5], [3.9, 0.03, 1.5]]} k={linea} color={COLORI.firma} width={4} />
      <mesh position={[xDot, 0.12, 1.5]} scale={appear(lt, 0.4)}>
        <sphereGeometry args={[0.14, 24, 24]} />
        <meshStandardMaterial color={COLORI.firma} />
      </mesh>
      {passi.map((p, i) => {
        const k = pop(lt, 0.5 + i * 1.1, 0.7);
        return (
          <group key={p.titolo} position={[X3[i], 2.2 + float(lt, i), 0]}>
            <Card w={3.4} h={2.4} k={k}>
              <group position={[-1.42, 0.92, 0]}>
                <Txt text={`0${i + 1}`} font="mono" size={0.2} color={COLORI.firma} />
                <Txt text={p.titolo} font="display" size={0.34} maxWidth={2.9} maxLines={2} position={[0, -0.4, 0]} />
                <Txt text={p.testo} size={0.23} maxWidth={2.85} color={COLORI.grafite} position={[0, -1.3, 0]} />
              </group>
            </Card>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.19 - float(lt, i), 1.5]} scale={k}>
              <circleGeometry args={[0.22, 32]} />
              <meshBasicMaterial color={COLORI.nero} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      <Shadow w={12} d={1.4} position={[0, 0, 0.2]} opacity={0.2} />
    </group>
  );
};

/** Pagina 12: data di lancio, invito, firma e QR (1:24–1:30). */
export const Contatti = () => {
  const { lt, t, config: c } = usePage('contatti');
  const tx = c.testi.contatti;
  const k = pop(lt, 0.6, 0.8);
  return (
    <group>
      <group position={[COL_X, TOP_Y, 0]}>
        <Txt text={tx.lancio.titolo} font="display" size={0.66} maxWidth={7.4} opacity={appear(lt, 0.1)} />
        <Txt text={tx.invito.titolo} font="display" size={0.58} maxWidth={7.4} color={COLORI.firma} position={[0, -1.7, 0]} opacity={appear(lt, 0.8)} />
        <Txt text={fill(tx.firma, c)} font="sign" size={0.95} position={[0, -2.75, 0]} opacity={appear(lt, 1.6, 1.0)} />
        <Txt text={tx.whatsapp} font="mono" size={0.19} color={COLORI.grafite} position={[0, -3.85, 0]} opacity={appear(lt, 2.0)} />
        <Txt text={fill(tx.piva, c)} font="mono" size={0.16} color={COLORI.grigio} position={[0, -4.2, 0]} opacity={appear(lt, 2.2)} />
      </group>
      <group position={[3.9, 2.4 + float(t), 0.3]} rotation={[0, -0.18 + Math.sin(t * 0.6) * 0.03, 0]}>
        <Card w={3.4} h={4.0} k={k}>
          <Qr value={c.qr} size={2.7} position={[0, 0.4, 0]} />
          <Txt text={tx.qrInvito} size={0.25} weight={700} align="center" position={[0, -1.25, 0]} />
        </Card>
      </group>
      <Shadow w={4} d={1.4} position={[3.9, 0, 0.3]} opacity={0.3 * k} />
    </group>
  );
};
