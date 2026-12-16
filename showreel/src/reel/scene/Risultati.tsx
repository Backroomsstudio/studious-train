import { easeOutCubic, range } from '../../core/ease';
import { appear, pop } from '../../three/anim';
import { RIPRESE } from '../../three/reel/preloadReel';
import { Lastra, Stella3D } from '../../three/reel/Oggetti';
import { Testo3D } from '../../three/reel/Testo3D';
import { COLORI } from '../../three/theme';
import { Txt } from '../../three/Txt';
import dati from '../datiSito.json';
import { FOLLOWER, MESI } from '../reel';
import { CENTRO, Etichetta, galleggia, Immagine, LARGO, SCHERMO, Telefono, type ScenaProps } from './comune';

/** Onda che si allarga da un punto al colpo. */
const Onda = ({ k, y, colore }: { k: number; y: number; colore: string }) =>
  k <= 0 || k >= 1 ? null : (
    <mesh position={[0, y, -0.5]}>
      <ringGeometry args={[0.4 + k * 2.6, 0.46 + k * 2.75, 64]} />
      <meshBasicMaterial color={colore} transparent opacity={(1 - k) * 0.8} toneMapped={false} />
    </mesh>
  );

/** 400 follower: il numero sale e si ferma con un colpo. */
const Follower = ({ ml }: { ml: number }) => {
  const sale = easeOutCubic(range(ml, 0.1, 1.2));
  const colpo = ml >= 1.2 ? Math.exp(-(ml - 1.2) * 9) : 0;
  return (
    <group>
      <Testo3D testo={String(Math.round(FOLLOWER * sale))} size={1.55} larghezza={LARGO} colore="#FFFFFF" luce={0.5 + colpo * 1.5} position={[0, CENTRO + 0.45, 0]} rotation={[0, (1 - sale) * 0.5, 0]} scale={1 + colpo * 0.12} />
      <Onda k={range(ml, 1.2, 1.9)} y={CENTRO + 0.45} colore={COLORI.firma} />
      <Txt text="Follower" size={0.34} font="display" color="#FFFFFF" align="center" anchorY="middle" uppercase opacity={appear(ml, 0.3, 0.3)} position={[0, CENTRO - 0.75, 0.2]} />
      <Txt text={`in ${MESI} mesi`} size={0.22} font="mono" color={COLORI.firma} align="center" anchorY="middle" uppercase tracking={0.12} opacity={appear(ml, 1.2, 0.25)} position={[0, CENTRO - 1.25, 0.2]} />
    </group>
  );
};

/** Quattro settimane, ognuna timbrata «Sold out». */
const SoldOut = ({ ml, t }: { ml: number; t: number }) => (
  <group>
    {[0, 1, 2, 3].map((i) => {
      const riga = easeOutCubic(range(ml, i * 0.08, 0.3 + i * 0.08));
      const timbro = range(ml, 0.2 + i * 0.4, 0.32 + i * 0.4);
      const y = CENTRO + 1.2 - i * 0.8 + galleggia(t, i, 0.02);
      return (
        <group key={i} position={[(1 - riga) * -4, y, 0]}>
          <Lastra w={3.3} h={0.62} bordo={timbro >= 1 ? COLORI.stati.rosso : '#3A3A44'} luce={timbro >= 1 ? 0.7 : 0.4}>
            <Txt text={`Settimana ${i + 1}`} size={0.16} font="mono" color="#FFFFFF" anchorY="middle" uppercase tracking={0.1} position={[-1.45, 0, 0]} />
          </Lastra>
          {timbro > 0 && (
            <group position={[0.6, 0, 0.3]} rotation={[0, 0, -0.1]} scale={1 + (1 - timbro) * 1.6}>
              <Testo3D testo="SOLD OUT" size={0.3} larghezza={1.75} colore={COLORI.stati.rosso} luce={1.3} profondita={0.08} />
            </group>
          )}
        </group>
      );
    })}
  </group>
);

/** Cinque stelle che si accendono una dopo l'altra e il voto preso dal sito. */
const Voto = ({ ml }: { ml: number }) => {
  const scintilla = ml >= 1.15 ? Math.exp(-(ml - 1.15) * 5) : 0;
  return (
    <group>
      {[0, 1, 2, 3, 4].map((i) => (
        <Stella3D key={i} accesa={range(ml, 0.15 + i * 0.2, 0.25 + i * 0.2)} position={[(i - 2) * 0.64, CENTRO + 1.15, 0]} rotation={[0, (1 - range(ml, 0.15 + i * 0.2, 0.35 + i * 0.2)) * Math.PI, 0]} scale={0.95 + scintilla * 0.2} />
      ))}
      <Testo3D testo={dati.voto} size={1.5} colore={COLORI.oro} luce={0.25 + scintilla * 0.5} larghezza={LARGO} position={[0, CENTRO - 0.2, 0]} scale={Math.max(0.001, pop(ml, 0.2, 0.5))} />
      <Txt text="su Google" size={0.24} font="mono" color="#FFFFFF" align="center" anchorY="middle" uppercase tracking={0.12} opacity={appear(ml, 1.15, 0.25)} position={[0, CENTRO - 1.25, 0.2]} />
    </group>
  );
};

/** Le recensioni vere sul sito e il loro numero. */
const Recensioni = ({ ml, t }: { ml: number; t: number }) => {
  const entra = easeOutCubic(range(ml, 0, 0.45));
  return (
    <group>
      <group position={[-0.95 - (1 - entra) * 3, CENTRO + galleggia(t, 2), 0]} rotation={[0, 0.3, 0]} scale={0.74}>
        <Telefono alone={COLORI.oro}>
          <Immagine src={RIPRESE.recensioni} w={SCHERMO.w} h={SCHERMO.h} />
        </Telefono>
      </group>
      <Testo3D testo={String(dati.recensioni)} size={1.1} larghezza={1.45} colore="#FFFFFF" luce={0.6} position={[1.0, CENTRO + 0.75, 0.4]} scale={Math.max(0.001, pop(ml, 0.15, 0.45))} />
      <Txt text="recensioni" size={0.2} font="mono" color={COLORI.oro} align="center" anchorY="middle" uppercase tracking={0.1} opacity={appear(ml, 0.3, 0.3)} position={[1.05, CENTRO - 0.05, 0.4]} />
      {[0, 1, 2].map((r) => {
        const k = pop(ml, 0.4 + r * 0.3, 0.3);
        if (k <= 0.001) return null;
        return (
          <group key={r} position={[1.05, CENTRO - 0.5 - r * 0.32, 0.4]} scale={k}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Stella3D key={i} accesa={0.75} position={[(i - 2) * 0.27, 0, 0]} scale={0.42} />
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** 28–36 s: i risultati di Backrooms Studio, numeri veri. */
export const Risultati = ({ t, m, ml }: ScenaProps) => (
  <group>
    <Etichetta testo="Risultati · Backrooms Studio" k={m === 0 ? appear(ml, 0, 0.3) : 1} />
    {m === 0 && <Follower ml={ml} />}
    {m === 1 && <SoldOut ml={ml} t={t} />}
    {m === 2 && <Voto ml={ml} />}
    {m === 3 && <Recensioni ml={ml} t={t} />}
  </group>
);
