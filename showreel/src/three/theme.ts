/** Identità visiva della linea di Luca: fondo chiaro, nero pieno, un colore firma e un accento. */
export const COLORI = {
  fondo: '#F3F3F0',
  pavimento: '#E8E8E3',
  nero: '#0B0B0C',
  grafite: '#2A2A2E',
  grigio: '#8A8A90',
  bianco: '#FFFFFF',
  firma: '#FF4A1C',
  accento: '#1F4BFF',
  oro: '#E3B341',
  ceramica: '#F7F5F0',
  metallo: '#B9BCC2',
  stati: { grigio: '#9AA0A6', verde: '#1E9E5A', rosso: '#E0322B' },
} as const;

export type FontId = 'display' | 'body' | 'mono' | 'sign';

export const FONT: Record<FontId, { family: string; weight: number }> = {
  display: { family: 'Unbounded', weight: 800 },
  body: { family: 'Instrument Sans', weight: 500 },
  mono: { family: 'IBM Plex Mono', weight: 500 },
  sign: { family: 'Caveat', weight: 700 },
};

/** Pesi da caricare prima di disegnare i testi. */
export const PESI_DA_CARICARE: ReadonlyArray<{ family: string; weight: number }> = [
  { family: 'Unbounded', weight: 800 },
  { family: 'Instrument Sans', weight: 500 },
  { family: 'Instrument Sans', weight: 700 },
  { family: 'IBM Plex Mono', weight: 500 },
  { family: 'Caveat', weight: 700 },
];
