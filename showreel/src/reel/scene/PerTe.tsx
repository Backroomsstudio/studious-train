import { easeOutCubic, range } from '../../core/ease';
import { appear, pop } from '../../three/anim';
import { Product } from '../../three/Products';
import { Lastra } from '../../three/reel/Oggetti';
import { Testo3D } from '../../three/reel/Testo3D';
import { COLORI } from '../../three/theme';
import { Txt } from '../../three/Txt';
import { CENTRO, galleggia, LARGO, type ScenaProps } from './comune';

/** La domanda: «la tua» cade dall'alto, «attività?» sale da sotto. */
const Domanda = ({ ml }: { ml: number }) => {
  const cade = easeOutCubic(range(ml, 0, 0.4));
  const sale = easeOutCubic(range(ml, 0.6, 1.1));
  return (
    <group>
      <Testo3D testo="LA TUA" size={0.95} larghezza={LARGO} colore="#FFFFFF" luce={0.5} position={[0, CENTRO + 0.6 + (1 - cade) * 4, 0]} rotation={[(1 - cade) * -1.2, 0, 0]} />
      {sale > 0 && (
        <Testo3D testo="ATTIVITÀ?" size={0.9} larghezza={LARGO} colore={COLORI.firma} luce={1.3} position={[0, CENTRO - 0.6 - (1 - sale) * 3, 0]} rotation={[(1 - sale) * 1.2, 0, 0]} />
      )}
    </group>
  );
};

const SERVIZI = ['Siti 3D', 'Storie 3D', 'Presentazioni', 'Video'];

/** Quattro schede, una per servizio, a tempo con i pop. */
const Servizi = ({ ml, t }: { ml: number; t: number }) => (
  <group>
    {SERVIZI.map((s, i) => {
      const k = pop(ml, i * 0.4, 0.4);
      if (k <= 0.001) return null;
      const x = i % 2 ? 0.95 : -0.95;
      const y = CENTRO + (i < 2 ? 0.85 : -0.85) + galleggia(t, i, 0.03);
      return (
        <group key={s} position={[x, y, 0]} rotation={[0, (1 - k) * 1.2, 0]} scale={k}>
          <Lastra w={1.8} h={1.55} bordo={i % 2 ? COLORI.accento : COLORI.firma} luce={0.6}>
            <Txt text={`0${i + 1}`} size={0.18} font="mono" color={i % 2 ? '#7F9BFF' : COLORI.firma} anchorY="middle" position={[-0.72, 0.5, 0]} />
            <Txt text={s} size={0.22} font="display" color="#FFFFFF" anchorY="middle" maxWidth={1.5} minSize={0.15} position={[-0.72, -0.35, 0]} />
          </Lastra>
        </group>
      );
    })}
  </group>
);

const PRODOTTI = [
  { kind: 'ingranaggio' as const, settore: 'Meccanica', x: -0.95, y: CENTRO + 1.05, s: 0.42, a: 0 },
  { kind: 'anello' as const, settore: 'Oreficeria', x: 1.0, y: CENTRO + 0.35, s: 0.6, a: 0.25 },
  { kind: 'tazza' as const, settore: 'Ospitalità', x: -0.55, y: CENTRO - 0.8, s: 0.55, a: 0.5 },
];

/** Prodotti 3D di settori diversi: girano e si aprono. */
const Prodotti = ({ ml, t }: { ml: number; t: number }) => (
  <group>
    {PRODOTTI.map((p) => {
      const k = pop(ml, p.a, 0.45);
      if (k <= 0.001) return null;
      return (
        <group key={p.kind} position={[p.x, p.y + galleggia(t, p.a * 9, 0.05), 0]}>
          <group scale={p.s * k} rotation={[0.35, t * 0.9, 0]}>
            <Product kind={p.kind} spin={t * 1.5} explode={Math.max(0, Math.sin(ml * 2.2)) * 0.5} />
          </group>
          <Txt text={p.settore} size={0.15} font="mono" color="#FFFFFF" align="center" anchorY="top" uppercase tracking={0.1} position={[0, -0.72, 0.8]} opacity={appear(ml, p.a + 0.3, 0.3)} />
        </group>
      );
    })}
  </group>
);

/** 50–56 s: e per la tua attività? Cosa faccio e con quali prodotti. */
export const PerTe = ({ t, m, ml }: ScenaProps) => (
  <group>
    {m === 0 && <Domanda ml={ml} />}
    {m === 1 && <Servizi ml={ml} t={t} />}
    {m === 2 && <Prodotti ml={ml} t={t} />}
  </group>
);
