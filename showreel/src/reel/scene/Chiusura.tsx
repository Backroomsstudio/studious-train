import { easeInOutCubic, easeOutCubic, lerp, range } from '../../core/ease';
import { config } from '../../data/presentationConfig';
import { appear, pop } from '../../three/anim';
import { Qr } from '../../three/Qr';
import { Testo3D } from '../../three/reel/Testo3D';
import { COLORI } from '../../three/theme';
import { Txt } from '../../three/Txt';
import { CENTRO, LARGO, type ScenaProps } from './comune';

/** 56–60 s: prenota 10 minuti, il QR per WhatsApp, il nome e il numero. */
export const Chiusura = ({ t, lt, m, ml }: ScenaProps) => {
  const gira = easeOutCubic(range(lt, 0.1, 0.7));
  const sale = easeInOutCubic(range(lt, 2, 2.45));
  const titolo = m === 0 ? pop(ml, 0, 0.45) : 1 - sale;
  const qrY = lerp(CENTRO - 0.15, CENTRO + 1.25, sale);
  const qrS = lerp(1.9, 1.45, sale);
  return (
    <group>
      {titolo > 0.001 && (
        <Testo3D testo="10 MINUTI" size={0.75} larghezza={LARGO} colore={COLORI.firma} luce={1.3} position={[0, CENTRO + 1.6, 0]} scale={titolo} />
      )}
      <group position={[0, qrY, 0]} rotation={[0, (1 - gira) * Math.PI + Math.sin(t * 1.3) * 0.06, 0]}>
        <mesh position={[0, 0, -0.05]}>
          <planeGeometry args={[qrS + 0.16, qrS + 0.16]} />
          <meshBasicMaterial color={COLORI.firma} toneMapped={false} />
        </mesh>
        <Qr value={config.qr} size={qrS} />
      </group>
      <Txt text={config.testi.contatti.qrInvito} size={0.17} font="mono" color="#FFFFFF" align="center" anchorY="middle" uppercase tracking={0.1} opacity={appear(lt, 0.6, 0.3) * (1 - sale)} position={[0, CENTRO - 1.4, 0.3]} />
      {m === 1 && (
        <>
          <Txt text="Luca Cappellari" size={0.38} font="display" color="#FFFFFF" align="center" anchorY="middle" maxWidth={LARGO} opacity={appear(ml, 0.2, 0.35)} position={[0, CENTRO - 0.3 + (1 - appear(ml, 0.2, 0.35)) * -0.3, 0.3]} />
          <Txt text={config.testi.contatti.whatsapp} size={0.2} font="mono" color={COLORI.firma} align="center" anchorY="middle" opacity={appear(ml, 0.55, 0.35)} position={[0, CENTRO - 0.95, 0.3]} />
        </>
      )}
    </group>
  );
};
