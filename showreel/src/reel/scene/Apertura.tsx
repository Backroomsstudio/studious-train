import { useMemo } from 'react';
import { range } from '../../core/ease';
import { Screen } from '../../three/Devices';
import { appear, pop } from '../../three/anim';
import { campionaForme, Nuvola } from '../../three/reel/Particelle';
import { formeTesto } from '../../three/reel/font3d';
import { Lastra } from '../../three/reel/Oggetti';
import { TINTE_SCRITTE, type Tinta } from '../tinte';
import { CENTRO, Etichetta, galleggia, LARGO, type ScenaProps } from './comune';
import { Scritta, Scritta3D } from './scritte';

/** Punti dentro un testo, centrato in x, largo al massimo `largo`, con la riga a quota `y`. */
const puntiTesto = (testo: string, quanti: number, largo: number, altezza: number, y: number, seme: number): Float32Array => {
  const punti = campionaForme(formeTesto(testo), quanti, seme);
  let min = Infinity;
  let max = -Infinity;
  let basso = Infinity;
  let alto = -Infinity;
  for (let i = 0; i < quanti; i++) {
    min = Math.min(min, punti[i * 3]);
    max = Math.max(max, punti[i * 3]);
    basso = Math.min(basso, punti[i * 3 + 1]);
    alto = Math.max(alto, punti[i * 3 + 1]);
  }
  const s = Math.min(largo / (max - min), altezza / (alto - basso));
  const out = new Float32Array(quanti * 3);
  for (let i = 0; i < quanti; i++) {
    out[i * 3] = (punti[i * 3] - (min + max) / 2) * s;
    out[i * 3 + 1] = (punti[i * 3 + 1] - (basso + alto) / 2) * s + y;
    out[i * 3 + 2] = punti[i * 3 + 2];
  }
  return out;
};

const PUNTI_NOME = 5200;

/** Il nome fatto di particelle: si raduna nel primo momento ed esplode al taglio. */
const Nome = ({ lt, t }: { lt: number; t: number }) => {
  const bersagli = useMemo(() => {
    const luca = puntiTesto('LUCA', 2000, 2.6, 1.0, CENTRO + 0.75, 3);
    const cognome = puntiTesto('CAPPELLARI', PUNTI_NOME - 2000, LARGO - 0.35, 0.7, CENTRO - 0.45, 5);
    const tutti = new Float32Array(PUNTI_NOME * 3);
    tutti.set(luca, 0);
    tutti.set(cognome, luca.length);
    return tutti;
  }, []);
  const raduna = range(lt, 0.05, 1.0);
  const esplodi = lt > 2 ? (lt - 2) * 2.2 : 0;
  return (
    <>
      <Nuvola bersagli={bersagli.subarray(0, 2000 * 3)} raduna={raduna} esplodi={esplodi} t={t} colore={TINTE_SCRITTE.bianco} dimensione={0.045} />
      <Nuvola bersagli={bersagli.subarray(2000 * 3)} raduna={range(lt, 0.2, 1.15)} esplodi={esplodi} t={t} colore={TINTE_SCRITTE.oro} dimensione={0.04} />
    </>
  );
};

const PAROLE: ReadonlyArray<{ testo: string; a: number; y: number; size: number; tinta: Tinta }> = [
  { testo: 'GRAFICA', a: 0.12, y: CENTRO + 1.15, size: 0.62, tinta: 'bianco' },
  { testo: '3D', a: 0.55, y: CENTRO, size: 1.25, tinta: 'oro' },
  { testo: 'MONTAGGIO', a: 1.05, y: CENTRO - 1.15, size: 0.62, tinta: 'bianco' },
];

/** Tre parole estruse che entrano ruotando, a tempo con il sottotitolo. */
const Parole = ({ ml }: { ml: number }) => (
  <>
    {PAROLE.map((p) => {
      const k = pop(ml, p.a, 0.45);
      if (k <= 0.001) return null;
      return (
        <Scritta3D
          key={p.testo}
          testo={p.testo}
          size={p.size}
          larghezza={LARGO}
          tinta={p.tinta}
          luce={p.tinta === 'oro' ? 0.6 : 0.5}
          position={[0, p.y, (1 - k) * 3]}
          rotation={[0, (1 - k) * -1.4 + Math.sin(ml * 2 + p.a) * 0.08, 0]}
          scale={Math.max(0.001, k)}
        />
      );
    })}
  </>
);

/** Il caso studio: la foto della Lounge arriva dal fondo del tunnel, poi il nome dello studio. */
const Caso = ({ ml, t }: { ml: number; t: number }) => {
  const k = appear(ml, 0, 0.55);
  const nome = pop(ml, 0.45, 0.5);
  return (
    <>
      <Etichetta testo="Caso studio" k={appear(ml, 0.1, 0.3)} />
      <group position={[0, CENTRO + 0.75 + galleggia(t, 1), -18 * (1 - k)]} rotation={[0.15 * (1 - k), -0.5 * (1 - k) + 0.12, 0]}>
        <Lastra w={3.5} h={2.15} luce={0.7}>
          <Screen src="assets/img/studio-lounge.webp" w={3.4} h={2.05} />
        </Lastra>
      </group>
      {nome > 0.001 && (
        <Scritta3D testo="BACKROOMS" size={0.62} larghezza={LARGO} position={[0, CENTRO - 0.85, 0.3]} rotation={[0, (1 - nome) * 1.2, 0]} scale={Math.max(0.001, nome)} luce={0.55} />
      )}
      <Scritta text="Studio di registrazione · Vicenza" size={0.17} font="mono" tinta="oro" align="center" anchorY="middle" tracking={0.06} opacity={appear(ml, 0.75, 0.3)} position={[0, CENTRO - 1.5, 0.3]} />
    </>
  );
};

/** 0–6 s: il nome, cosa c'è dentro il video, il caso Backrooms Studio. */
export const Apertura = ({ t, lt, m, ml }: ScenaProps) => (
  <group>
    {lt < 3.2 && <Nome lt={lt} t={t} />}
    {m === 1 && <Parole ml={ml} />}
    {m === 2 && <Caso ml={ml} t={t} />}
  </group>
);
