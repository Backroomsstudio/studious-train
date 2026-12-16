import { easeOutCubic, range } from '../../core/ease';
import { Chip } from '../../three/kit';
import { appear, pop } from '../../three/anim';
import { RIPRESE } from '../../three/reel/preloadReel';
import { Casella, Lastra } from '../../three/reel/Oggetti';
import { COLORI } from '../../three/theme';
import { Txt } from '../../three/Txt';
import { CENTRO, galleggia, Immagine, SCHERMO, Telefono, type ScenaProps } from './comune';

const PASSI = ['1  Servizio', '2  Giorno e ora', '3  Pagamento'];
/** Il pulsante «avanti» nella pagina di prenotazione, in proporzione allo schermo. */
const AVANTI = { x: 0.85, y: 0.86 };

const VUOTO = '#24242C';
const { grigio: GRIGIO, verde: VERDE, rosso: ROSSO } = COLORI.stati;
/** Una settimana di esempio nel calendario: righe di tre giorni. La casella [1][1] è quella che si paga. */
const SETTIMANA = [
  [VERDE, VUOTO, ROSSO],
  [VUOTO, VUOTO, VERDE],
  [ROSSO, VERDE, VUOTO],
  [VUOTO, ROSSO, VERDE],
];
const GIORNI = ['Lun', 'Mar', 'Mer'];
const LEGENDA = [
  { testo: 'In attesa', colore: GRIGIO },
  { testo: 'Pagato', colore: VERDE },
  { testo: 'Da saldare', colore: ROSSO },
];
const PASSO = 0.6;

/** Colore della casella che si prenota: libera, poi in attesa di pagamento, poi pagata. */
const coloreScelta = (lt: number): string => (lt >= 4.3 ? VERDE : lt >= 4 ? GRIGIO : VUOTO);

/** Griglia del calendario: le righe si girano a tempo con i tic, la casella scelta diventa verde. */
const Calendario = ({ lt, ml, m }: { lt: number; ml: number; m: number }) => {
  const zoom = m === 2 ? easeOutCubic(range(ml, 0, 0.5)) : 0;
  return (
    <group position={[0.95 - zoom * 0.95, CENTRO + 0.05 - zoom * 0.3, zoom * 0.6]} scale={1 + zoom * 0.1}>
      {GIORNI.map((g, c) => (
        <Txt key={g} text={g} size={0.13} font="mono" color="#FFFFFF" align="center" anchorY="middle" uppercase tracking={0.12} position={[(c - 1) * PASSO, 1.25, 0]} />
      ))}
      {SETTIMANA.map((riga, r) => {
        const giro = m === 1 ? 1 - easeOutCubic(range(ml, 0.2 + r * 0.25, 0.45 + r * 0.25)) : 0;
        return riga.map((colore, c) => {
          const scelta = r === 1 && c === 1;
          const col = scelta ? coloreScelta(lt) : colore;
          const brilla = scelta && col === VERDE ? 1.6 * Math.exp(-(lt - 4.3) * 2) + 0.4 : 0.15;
          return <Casella key={`${r}-${c}`} colore={col} giro={giro} luce={brilla} position={[(c - 1) * PASSO, 0.85 - r * PASSO, scelta && m === 2 ? 0.15 : 0]} />;
        });
      })}
      {LEGENDA.map((l, i) => (
        <group key={l.testo} position={[-0.75, -1.5 - i * 0.22, 0]} visible={m === 1}>
          <mesh>
            <circleGeometry args={[0.06, 20]} />
            <meshBasicMaterial color={l.colore} toneMapped={false} />
          </mesh>
          <Txt text={l.testo} size={0.11} font="mono" color="#FFFFFF" anchorY="middle" uppercase tracking={0.08} position={[0.14, 0, 0]} opacity={appear(lt, 2.9 + i * 0.12, 0.3)} />
        </group>
      ))}
    </group>
  );
};

/** 14–20 s: si prenota e si paga sul sito, il calendario è quello vero, lo slot pagato diventa verde. */
export const Prenota = ({ t, lt, m, ml }: ScenaProps) => {
  const entra = easeOutCubic(range(lt, 0, 0.55));
  const tocco = m === 0 ? range(ml, 0.8, 1.2) : 0;
  return (
    <group>
      {m === 0 && (
        <group position={[0.5 + 3 * (1 - entra), CENTRO + galleggia(t, 0.3), 0]} rotation={[0, -0.2 + 0.7 * (1 - entra), 0]} scale={0.82}>
          <Telefono>
            <Immagine src={RIPRESE.prenota} w={SCHERMO.w} h={SCHERMO.h} />
            {tocco > 0 && tocco < 1 && (
              <mesh position={[(AVANTI.x - 0.5) * SCHERMO.w, (0.5 - AVANTI.y) * SCHERMO.h, 0.02]}>
                <ringGeometry args={[0.06 + tocco * 0.4, 0.11 + tocco * 0.42, 40]} />
                <meshBasicMaterial color="#FFFFFF" transparent opacity={1 - tocco} toneMapped={false} />
              </mesh>
            )}
          </Telefono>
        </group>
      )}
      {m === 0 &&
        PASSI.map((p, i) => (
          <Chip key={p} text={p} size={0.17} bg={i === 2 ? COLORI.firma : '#1B1B22'} k={pop(ml, 0.1 + i * 0.3, 0.35)} position={[-1.65, CENTRO + 0.75 - i * 0.55, 1]} />
        ))}
      {m === 1 && (
        <group position={[-1.0, CENTRO, -0.3]} rotation={[0, 0.3, 0]} scale={0.7 * (0.6 + 0.4 * easeOutCubic(range(ml, 0, 0.4)))}>
          <Telefono alone={COLORI.accento}>
            <Immagine src={RIPRESE.calendario} w={SCHERMO.w} h={SCHERMO.h} />
          </Telefono>
        </group>
      )}
      {m >= 1 && <Calendario lt={lt} ml={ml} m={m} />}
      {m === 2 && (
        <>
          <Chip text="Pagato" size={0.22} bg={VERDE} dot="#FFFFFF" k={pop(ml, 0.3, 0.4)} position={[0.25, CENTRO + 0.25, 2]} />
          <group position={[0, CENTRO + 1.6 + (1 - easeOutCubic(range(ml, 0.9, 1.25))) * 1.5, 0.6]}>
            {ml >= 0.9 && (
              <Lastra w={3.3} h={0.62} bordo={VERDE} luce={0.55}>
                <Txt text="Nuova prenotazione · pagata online" size={0.14} font="body" weight={700} color="#FFFFFF" align="center" anchorY="middle" maxWidth={3.1} />
              </Lastra>
            )}
          </group>
        </>
      )}
    </group>
  );
};
