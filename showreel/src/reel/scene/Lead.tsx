import { easeOutCubic, lerp, range } from '../../core/ease';
import { Chip } from '../../three/kit';
import { appear, pop } from '../../three/anim';
import { RIPRESE } from '../../three/reel/preloadReel';
import { Lastra } from '../../three/reel/Oggetti';
import { Testo3D } from '../../three/reel/Testo3D';
import { COLORI } from '../../three/theme';
import { Txt } from '../../three/Txt';
import { CENTRO, Etichetta, galleggia, Immagine, LARGO, SCHERMO, Telefono, type ScenaProps } from './comune';

/** Prima sessione: 20 euro al posto di 50, il vecchio prezzo barrato al timbro. */
const Prezzo = ({ ml }: { ml: number }) => {
  const barra = easeOutCubic(range(ml, 0.8, 0.95));
  return (
    <group>
      <Testo3D testo="€20" size={1.7} larghezza={LARGO} colore={COLORI.firma} luce={1.3} position={[0, CENTRO + 0.45, 0]} scale={Math.max(0.001, pop(ml, 0, 0.45))} />
      <group position={[0, CENTRO - 0.9, 0]} scale={Math.max(0.001, pop(ml, 0.4, 0.35))}>
        <Testo3D testo="€50" size={0.62} colore="#8A8A90" luce={0.1} />
        {barra > 0 && (
          <mesh position={[0, 0, 0.25]} rotation={[0, 0, 0.12]} scale={[barra, 1, 1]}>
            <boxGeometry args={[1.9, 0.09, 0.05]} />
            <meshBasicMaterial color={COLORI.stati.rosso} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** Il Pass che il sito propone al pagamento: scheda che si gira e bollino −10%. */
const Pass = ({ ml, t }: { ml: number; t: number }) => {
  const gira = easeOutCubic(range(ml, 0, 0.5));
  return (
    <group>
      <group position={[0, CENTRO + 0.2 + galleggia(t, 1), 0]} rotation={[0.12, (1 - gira) * Math.PI + Math.sin(t) * 0.08, 0]}>
        <Lastra w={3.3} h={2.05} bordo={COLORI.firma} luce={0.75}>
          <Txt text="Backrooms" size={0.34} font="display" color="#FFFFFF" anchorY="middle" uppercase position={[-1.45, 0.45, 0]} />
          <Txt text="Pass" size={0.34} font="display" color={COLORI.firma} anchorY="middle" uppercase position={[-1.45, 0.02, 0]} />
          <Txt text="Proposto al pagamento" size={0.13} font="mono" color="#FFFFFF" anchorY="middle" uppercase tracking={0.08} position={[-1.45, -0.6, 0]} />
        </Lastra>
      </group>
      <group position={[1.1, CENTRO + 1.35, 0.7]} rotation={[0, 0, 0.18]} scale={Math.max(0.001, pop(ml, 0.4, 0.4))}>
        <mesh>
          <circleGeometry args={[0.62, 48]} />
          <meshBasicMaterial color={COLORI.firma} toneMapped={false} />
        </mesh>
        <Testo3D testo="−10%" size={0.34} larghezza={1.05} colore="#FFFFFF" luce={0.9} profondita={0.08} position={[0, 0, 0.06]} />
      </group>
    </group>
  );
};

const VOCI = ['+ Sessioni', '+ Beat su misura', '+ Mix & Master'];

/** Il configuratore del pacchetto sul sito e le voci che si aggiungono. */
const Pacchetto = ({ ml, t }: { ml: number; t: number }) => {
  const entra = easeOutCubic(range(ml, 0, 0.45));
  return (
    <group>
      <group position={[-0.9, CENTRO + galleggia(t, 3), -0.2]} rotation={[0, lerp(0.9, 0.28, entra), 0]} scale={0.76}>
        <Telefono>
          <Immagine src={RIPRESE.pacchetto} w={SCHERMO.w} h={SCHERMO.h} />
        </Telefono>
      </group>
      {VOCI.map((v, i) => (
        <Chip key={v} text={v} size={0.17} bg={i === 2 ? COLORI.accento : '#1B1B22'} k={pop(ml, 0.2 + i * 0.5, 0.35)} position={[-0.15, CENTRO + 1.0 - i * 0.55, 1.2]} />
      ))}
      <Chip text="Fino al −30%" size={0.2} bg={COLORI.firma} dot="#FFFFFF" k={pop(ml, 1.45, 0.35)} position={[-0.15, CENTRO - 0.75, 1.2]} />
    </group>
  );
};

const PERCORSO = ['Storia', 'Sito', 'Tour 3D', 'Prenota', 'Pagato'];

/** Il percorso del cliente: le tappe si accendono una dopo l'altra fino al pagamento. */
const Percorso = ({ ml }: { ml: number }) => {
  const colpo = ml >= 1.6 ? Math.exp(-(ml - 1.6) * 6) : 0;
  return (
    <group>
      {PERCORSO.map((p, i) => {
        const accesa = range(ml, 0.1 + i * 0.3, 0.2 + i * 0.3);
        const ultima = i === PERCORSO.length - 1;
        const x = (i % 2 ? 0.35 : -0.35) * (1 - colpo * 0.3);
        const y = CENTRO + 1.5 - i * 0.74;
        const k = easeOutCubic(range(ml, i * 0.06, 0.25 + i * 0.06));
        return (
          <group key={p} position={[x - (1 - k) * 5 * (i % 2 ? -1 : 1), y, 0]} scale={1 + colpo * 0.06}>
            <Lastra w={2.3} h={0.52} bordo={ultima ? COLORI.stati.verde : COLORI.firma} luce={0.12 + accesa * (ultima ? 0.9 : 0.6)}>
              <Txt text={`0${i + 1}`} size={0.13} font="mono" color={ultima ? COLORI.stati.verde : COLORI.firma} anchorY="middle" position={[-0.98, 0, 0]} opacity={0.4 + accesa * 0.6} />
              <Txt text={p} size={0.2} font="display" color="#FFFFFF" anchorY="middle" uppercase position={[-0.62, 0, 0]} opacity={0.35 + accesa * 0.65} />
            </Lastra>
            {i > 0 && (
              <mesh position={[i % 2 ? -0.35 : 0.35, 0.37, -0.05]} rotation={[0, 0, i % 2 ? -0.75 : 0.75]}>
                <boxGeometry args={[0.035, 0.42, 0.02]} />
                <meshBasicMaterial color={accesa > 0 ? COLORI.firma : '#3A3A44'} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

const ETICHETTE = ['Prima sessione', 'Al pagamento', 'Crea il tuo pacchetto', 'Un solo percorso'];

/** 36–44 s: le offerte del sito, dalla prima sessione al percorso completo. */
export const Lead = ({ t, m, ml }: ScenaProps) => (
  <group>
    <Etichetta testo={ETICHETTE[m]} k={appear(ml, 0, 0.3)} />
    {m === 0 && <Prezzo ml={ml} />}
    {m === 1 && <Pass ml={ml} t={t} />}
    {m === 2 && <Pacchetto ml={ml} t={t} />}
    {m === 3 && <Percorso ml={ml} />}
  </group>
);
