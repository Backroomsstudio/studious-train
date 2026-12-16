import { fill } from '../data/presentationConfig';
import { appear, pop } from '../three/anim';
import { Callout, Card, Chip, chipWidth, Counter, Shadow } from '../three/kit';
import { Phone, Screen } from '../three/Devices';
import { usePage } from '../three/StageContext';
import { Txt } from '../three/Txt';
import { COLORI } from '../three/theme';
import { COL_X, float, Stars, TOP_Y } from './common';

/** Pagina 3: prenotazioni e pagamenti online (0:20–0:27). */
export const Prenotazioni = () => {
  const { lt, config: c } = usePage('prenotazioni');
  const tx = c.testi.prenotazioni;
  const phoneK = pop(lt, 0.2, 0.8);
  return (
    <group>
      <group position={[COL_X, TOP_Y, 0]}>
        <Txt text={tx.titolo} font="display" size={0.5} maxWidth={4.2} maxLines={2} minSize={0.4} opacity={appear(lt, 0.1)} />
        {tx.fatti.map((f, i) => (
          <group key={f.testo} position={[0, -1.75 - i * 0.82, 0]}>
            <Counter to={Number(f.valore)} t={lt} t0={1.0 + i * 0.35} dur={1.2} size={0.5} color={COLORI.firma} />
            <Txt text={f.testo} size={0.25} color={COLORI.grafite} position={[1.25, -0.12, 0]} opacity={appear(lt, 1.2 + i * 0.35)} />
          </group>
        ))}
      </group>
      <group position={[-0.5, 2.4 + (1 - phoneK) * -1 + float(lt), 0.3]} rotation={[0, 0.16, 0]} scale={[phoneK, phoneK, phoneK]}>
        <Phone src={c.media.schermate.prenota} />
      </group>
      <Shadow w={2.8} d={1.2} position={[-0.5, 0, 0.3]} opacity={0.3 * phoneK} />
      {tx.callout.map((testo, i) => {
        const y = 4.0 - i * 0.78;
        const k = appear(lt, 1.8 + i * 0.5, 0.7);
        return (
          <group key={testo}>
            <Callout points={[[0.25, y - 0.25, 0.6], [1.15, y, 0.6], [1.6, y, 0.6]]} k={k} color={COLORI.nero} />
            <Txt text={testo} size={0.26} weight={700} maxWidth={4.3} maxLines={1} anchorY="middle" position={[1.75, y, 0.6]} opacity={appear(lt, 2.1 + i * 0.5)} />
          </group>
        );
      })}
      {tx.stati.map((s, i) => (
        <Chip
          key={s.testo}
          text={s.testo}
          size={0.19}
          bg={COLORI.bianco}
          fg={COLORI.nero}
          dot={COLORI.stati[s.colore]}
          position={[1.75, 1.45 - i * 0.52, 0.6]}
          k={pop(lt, 3.8 + i * 0.3)}
        />
      ))}
    </group>
  );
};

/** Pagina 4: contabilità e recensioni automatiche (0:27–0:33). */
export const Automazioni = () => {
  const { lt, config: c } = usePage('automazioni');
  const tx = c.testi.automazioni;
  const colori = [COLORI.stati.verde, COLORI.stati.verde, COLORI.stati.rosso, COLORI.stati.verde, COLORI.stati.grigio];
  const lunghezze = [2.4, 1.8, 2.9, 2.1, 1.5];
  const giro = lt * 2.2;
  return (
    <group>
      <group position={[-3.15, 2.45, 0]}>
        <Card w={5.9} h={4.1} k={pop(lt, 0.1, 0.7)}>
          <group position={[-2.6, 1.7, 0]}>
            <Txt text={tx.registro.titolo} size={0.36} weight={700} maxWidth={5.2} opacity={appear(lt, 0.4)} />
            <Txt text={tx.registro.testo} size={0.23} color={COLORI.grafite} position={[0, -0.98, 0]} opacity={appear(lt, 0.7)} />
            {lunghezze.map((l, i) => {
              const k = appear(lt, 1.1 + i * 0.32, 0.5);
              return (
                <group key={i} position={[0, -1.68 - i * 0.4, 0]}>
                  <mesh position={[0.1, 0, 0]} scale={[k, k, 1]}>
                    <circleGeometry args={[0.09, 20]} />
                    <meshBasicMaterial color={colori[i]} toneMapped={false} />
                  </mesh>
                  <mesh position={[0.4 + (l * k) / 2, 0, 0]}>
                    <planeGeometry args={[Math.max(0.001, l * k), 0.16]} />
                    <meshBasicMaterial color="#D9D9D4" toneMapped={false} />
                  </mesh>
                  <mesh position={[4.6 - 0.35, 0, 0]} scale={[k, 1, 1]}>
                    <planeGeometry args={[0.7, 0.16]} />
                    <meshBasicMaterial color={COLORI.grafite} toneMapped={false} />
                  </mesh>
                </group>
              );
            })}
          </group>
        </Card>
      </group>
      <group position={[3.25, 2.45, 0.2]}>
        <Card w={4.6} h={4.1} color={COLORI.nero} k={pop(lt, 0.45, 0.7)}>
          <group position={[-1.95, 1.7, 0]}>
            <Counter to={c.studio.recensioni.numero} t={lt} t0={1.0} dur={1.8} size={1.0} color={COLORI.bianco} />
            <Txt text={tx.recensioni.etichetta} size={0.28} color={COLORI.bianco} position={[0, -1.3, 0]} opacity={appear(lt, 1.3)} />
            <Txt text={fill(tx.recensioni.voto, c)} font="display" size={0.42} color={COLORI.firma} position={[0, -1.85, 0]} opacity={appear(lt, 1.8)} />
            <Stars lt={lt} t0={2.0} size={0.13} position={[1.05, -2.1, 0]} />
            <Txt text={tx.recensioni.titolo} size={0.25} color="#CFCFCA" maxWidth={3.9} position={[0, -2.65, 0]} opacity={appear(lt, 2.4)} />
          </group>
          <group position={[1.65, 1.45, 0.02]} rotation={[0, 0, -giro]} scale={appear(lt, 1.0)}>
            <mesh>
              <torusGeometry args={[0.28, 0.045, 12, 48, Math.PI * 1.6]} />
              <meshBasicMaterial color={COLORI.firma} toneMapped={false} />
            </mesh>
          </group>
        </Card>
      </group>
      <Shadow w={11} d={1.8} position={[0, 0, 0.3]} opacity={0.22 * appear(lt, 0.2)} />
    </group>
  );
};

/** Pagina 5: regia per le dirette TikTok, con grafiche vere (0:33–0:40). */
export const Dirette = () => {
  const { lt, config: c } = usePage('dirette');
  const tx = c.testi.dirette;
  const [regia, ...verticali] = [c.media.dirette[0], c.media.dirette[1], c.media.dirette[2], c.media.dirette[3]];
  let x = 0;
  return (
    <group>
      <group position={[COL_X, TOP_Y, 0]}>
        <Txt text={tx.titolo} font="display" size={0.5} maxWidth={4.8} opacity={appear(lt, 0.1)} />
      </group>
      <group position={[-3.75, 1.55 + float(lt, 1), 0.2]} rotation={[0, 0.12, 0]}>
        <Card w={4.0} h={2.45} color={COLORI.nero} k={pop(lt, 0.4, 0.7)}>
          <Screen src={regia} w={3.84} h={2.29} />
        </Card>
      </group>
      {verticali.map((src, i) => (
        <group key={src} position={[1.05 + i * 2.05, 2.55 + float(lt, i * 1.7), -0.3 + Math.abs(i - 1) * 0.25]} rotation={[0, -0.12 + i * 0.12, 0]}>
          <Card w={1.86} h={3.25} color={COLORI.nero} k={pop(lt, 0.7 + i * 0.22, 0.7)}>
            <Screen src={src} w={1.74} h={3.13} />
          </Card>
        </group>
      ))}
      <group position={[-0.3, 0.5, 0.6]}>
        {tx.chip.map((testo, i) => {
          const item = <Chip key={testo} text={testo} size={0.18} position={[x, 0, 0]} k={pop(lt, 2.3 + i * 0.3)} />;
          x += chipWidth(testo, 0.18) + 0.14;
          return item;
        })}
      </group>
      <Txt text="Grafiche reali · dati di prova" font="mono" size={0.14} color={COLORI.grigio} align="right" position={[6.25, 4.55, -0.2]} opacity={appear(lt, 1.5)} uppercase />
      <Shadow w={10} d={1.6} position={[0.5, 0, 0.2]} opacity={0.22 * appear(lt, 0.4)} />
    </group>
  );
};
