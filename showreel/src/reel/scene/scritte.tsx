import { Chip, type ChipProps } from '../../three/kit';
import { Testo3D, type Testo3DProps } from '../../three/reel/Testo3D';
import { TONI_REEL } from '../../three/theme';
import { Txt, type TxtProps } from '../../three/Txt';
import { TINTE_SCRITTE, type Tinta } from '../tinte';

/** Quanto brilla e quanto è metallico il testo estruso, per colore. */
const LUCE: Record<Tinta, number> = { bianco: 0.45, oro: 0.4 };
const METALLO: Record<Tinta, number> = { bianco: 0.55, oro: 0.6 };

export type ScrittaProps = Omit<TxtProps, 'color'> & { tinta?: Tinta };

/** Testo piatto del reel: bianco oppure oro, nient'altro. */
export const Scritta = ({ tinta = 'bianco', ...p }: ScrittaProps) => <Txt {...p} color={TINTE_SCRITTE[tinta]} />;

export type Scritta3DProps = Omit<Testo3DProps, 'colore'> & { tinta?: Tinta };

/** Testo estruso del reel: bianco oppure oro, nient'altro. */
export const Scritta3D = ({ tinta = 'bianco', luce, metallo, ...p }: Scritta3DProps) => (
  <Testo3D {...p} colore={TINTE_SCRITTE[tinta]} luce={luce ?? LUCE[tinta]} metallo={metallo ?? METALLO[tinta]} />
);

export type PillolaProps = Omit<ChipProps, 'fg' | 'bg'> & { tinta?: Tinta };

/** Pillola su nero caldo con la scritta bianca oppure oro. */
export const Pillola = ({ tinta = 'bianco', ...p }: PillolaProps) => <Chip {...p} bg={TONI_REEL.nero} fg={TINTE_SCRITTE[tinta]} />;
