import { easeInOutCubic, easeOutCubic, lerp, range } from '../../core/ease';
import { Chip } from '../../three/kit';
import { appear, pop } from '../../three/anim';
import { RIPRESE } from '../../three/reel/preloadReel';
import { Testo3D } from '../../three/reel/Testo3D';
import { COLORI } from '../../three/theme';
import { Txt } from '../../three/Txt';
import { CENTRO, Clip, SCHERMO, Telefono, type ScenaProps } from './comune';

/** Secondi della ripresa del tour in cui il sito cambia tappa e luci (vedi scripts/riprese.mjs). */
const TOUR = { tappa: 70 / 30, viola: 150 / 30, blu: 195 / 30 };
/** Il pulsante «Entra in 3D» nella home da telefono, in proporzione all'altezza dello schermo. */
const PULSANTE_Y = 0.864;

const LED = [
  { nome: 'Rosso', colore: '#FF2A2A', a: 0.2 },
  { nome: 'Viola', colore: '#8B3DFF', a: 0.6 },
  { nome: 'Blu', colore: '#2F6BFF', a: 1.0 },
  { nome: 'Bianco caldo', colore: '#FFD9A0', a: 1.4 },
];

/** Quale ripresa e quale secondo mostra il telefono a `lt` secondi dall'inizio della sezione. */
const schermata = (lt: number): { clip: 'home' | 'tour'; tempo: number } => {
  if (lt < 2) return { clip: 'home', tempo: 1.5 + lt * 1.2 };
  if (lt < 2.75) return { clip: 'home', tempo: 0.5 };
  if (lt < 4) return { clip: 'tour', tempo: lt - 2.75 };
  if (lt < 6) return { clip: 'tour', tempo: 1.25 + (lt - 4) };
  return { clip: 'tour', tempo: 4.4 + (lt - 6) * 1.25 };
};

/** Posizione del telefono: entra dal basso, si centra, entra nel tour, si sposta per le luci. */
const telefono = (lt: number) => {
  const entra = easeOutCubic(range(lt, 0, 0.6));
  const centra = easeInOutCubic(range(lt, 2.0, 2.45));
  const zoom = easeInOutCubic(range(lt, 2.6, 3.1));
  const lato = easeInOutCubic(range(lt, 6.0, 6.45));
  return {
    x: lerp(lerp(0.45, 0, centra), 0.42, lato),
    y: lerp(lerp(CENTRO - 6 * (1 - entra), 0.55, zoom), CENTRO - 0.05, lato),
    ry: lerp(-0.22 - 0.7 * (1 - entra) + Math.min(lt, 2) * 0.04, 0, centra),
    s: lerp(lerp(0.8, 1.05, zoom), 0.98, lato),
  };
};

/** Colore delle luci del tour in quel momento della ripresa. */
const coloreLed = (tempoTour: number): string => (tempoTour >= TOUR.blu ? LED[2].colore : tempoTour >= TOUR.viola ? LED[1].colore : LED[0].colore);

/** Anello che gira intorno al telefono e conta i gradi. */
const Giro = ({ ml, t, colore }: { ml: number; t: number; colore: string }) => {
  const k = appear(ml, 0, 0.35);
  const gradi = Math.round(range(ml, 0.4, 1.4) * 360);
  return (
    <group>
      <group position={[0, 0.55, 0]} rotation={[1.2, 0, t * 0.9]} scale={Math.max(0.001, k)}>
        <mesh>
          <torusGeometry args={[1.95, 0.018, 12, 160]} />
          <meshBasicMaterial color={colore} toneMapped={false} />
        </mesh>
        <mesh position={[1.95, 0, 0]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
      </group>
      <group position={[0.9, -0.6, 1.2]} rotation={[0, -0.3, 0.06]} scale={Math.max(0.001, pop(ml, 0.3, 0.4))}>
        <Testo3D testo={`${gradi}°`} size={0.42} colore={COLORI.firma} luce={1.3} larghezza={1.5} />
      </group>
    </group>
  );
};

/** Le quattro luci del tour, una per volta. */
const Luci = ({ ml }: { ml: number }) => (
  <group position={[-1.62, CENTRO + 1.05, 0.8]}>
    {LED.map((l, i) => {
      const k = pop(ml, l.a, 0.35);
      if (k <= 0.001) return null;
      return (
        <group key={l.nome} position={[0, -i * 0.62, 0]} scale={k}>
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.17, 24, 24]} />
            <meshBasicMaterial color={l.colore} toneMapped={false} />
          </mesh>
          <Txt text={l.nome} size={0.1} font="mono" color="#FFFFFF" align="center" anchorY="middle" uppercase tracking={0.1} position={[0, -0.22, 0]} />
        </group>
      );
    })}
  </group>
);

/** 6–14 s: la home, il tocco su «Entra in 3D», il tour a 360 gradi, le luci. */
export const Sito = ({ t, lt, m, ml, useClip }: ScenaProps) => {
  const p = telefono(lt);
  const s = schermata(lt);
  const tocco = m === 1 ? range(ml, 0.35, 0.75) : 0;
  return (
    <group>
      <group position={[p.x, p.y, 0]} rotation={[0, p.ry, 0]} scale={p.s}>
        <Telefono alone={m === 3 ? coloreLed(s.tempo) : COLORI.firma} luce={0.5}>
          <Clip file={RIPRESE[s.clip]} poster={s.clip === 'home' ? RIPRESE.homePoster : RIPRESE.tourPoster} tempo={s.tempo} useClip={useClip} />
          {tocco > 0 && tocco < 1 && (
            <mesh position={[0, (0.5 - PULSANTE_Y) * SCHERMO.h, 0.02]}>
              <ringGeometry args={[0.1 + tocco * 0.55, 0.16 + tocco * 0.58, 48]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={1 - tocco} toneMapped={false} />
            </mesh>
          )}
        </Telefono>
      </group>
      {m === 0 && (
        <>
          <Chip text="Tour 3D" size={0.2} bg={COLORI.firma} dot="#FFFFFF" k={pop(ml, 0.35, 0.4)} position={[-1.62, CENTRO + 1.25, 1]} />
          <Chip text="Prima sessione €20" size={0.17} bg="#1B1B22" k={pop(ml, 0.7, 0.4)} position={[-1.62, CENTRO - 1.0, 1]} />
        </>
      )}
      {m === 2 && <Giro ml={ml} t={t} colore={COLORI.firma} />}
      {m === 2 && (
        <Txt
          text={s.tempo >= TOUR.tappa ? '02 / 09' : '01 / 09'}
          size={0.24}
          font="display"
          color="#FFFFFF"
          align="center"
          anchorY="middle"
          opacity={appear(ml, 0.2, 0.3)}
          position={[-0.85, 2.2, 1.2]}
          scale={1 + 0.25 * Math.exp(-Math.max(0, s.tempo - TOUR.tappa) * 8) * (s.tempo >= TOUR.tappa ? 1 : 0)}
        />
      )}
      {m === 3 && <Luci ml={ml} />}
    </group>
  );
};
