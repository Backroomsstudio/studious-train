export type Vec3 = readonly [number, number, number];

/** Inquadratura di una battuta, relativa alla stazione della sua pagina. */
export type ShotSpec = {
  /** Posizione della camera all'inizio della battuta. */
  readonly da: Vec3;
  /** Posizione della camera alla fine della battuta. */
  readonly a: Vec3;
  /** Punto guardato. */
  readonly guarda: Vec3;
  /** Larghezza (in unità del mondo) che deve restare in quadro. */
  readonly larghezza: number;
};

export type BeatSpec = {
  readonly id: string;
  readonly pagina: string;
  readonly durata: number;
  readonly voce: string;
  readonly shot: ShotSpec;
};

export type Beat = BeatSpec & {
  readonly indice: number;
  readonly inizio: number;
  readonly fine: number;
};

export type Timeline = {
  readonly beats: readonly Beat[];
  readonly durata: number;
};
