import { loadImage, preloadAll, type Resolve } from '../preload';
import { caricaFont3d, FONT_3D } from './font3d';

/** Foto e poster delle riprese del sito: se mancano (`npm run riprese` non lanciato) le scene mostrano il fondo. */
export const RIPRESE = {
  home: 'assets/reel/home.mp4',
  tour: 'assets/reel/tour.mp4',
  homePoster: 'assets/reel/home.jpg',
  tourPoster: 'assets/reel/tour.jpg',
  prenota: 'assets/reel/prenota.jpg',
  calendario: 'assets/reel/calendario.jpg',
  pacchetto: 'assets/reel/pacchetto.jpg',
  pass: 'assets/reel/pass.jpg',
  recensioni: 'assets/reel/recensioni.jpg',
  landing: ['assets/reel/landing-voce.jpg', 'assets/reel/landing-mix.jpg', 'assets/reel/landing-produzione.jpg'],
} as const;

const FOTO_RIPRESE: string[] = [
  RIPRESE.homePoster,
  RIPRESE.tourPoster,
  RIPRESE.prenota,
  RIPRESE.calendario,
  RIPRESE.pacchetto,
  RIPRESE.pass,
  RIPRESE.recensioni,
  ...RIPRESE.landing,
];

/** Altre immagini del reel, già prodotte da `npm run assets`. */
const ALTRE = ['assets/img/studio-engineer.webp', 'assets/img/studio-mic1.webp', 'assets/img/studio-logo-wall.webp'];

let pronto: Promise<void> | null = null;

/** Tutto quello che il reel legge senza attese: font, immagini, font 3D e i caratteri dei sottotitoli. */
export const preloadReel = (resolve: Resolve): Promise<void> => {
  pronto ??= Promise.all([
    preloadAll(resolve),
    caricaFont3d(resolve(FONT_3D)),
    document.fonts.load('800 64px "Inter"', 'AÀaè0123'),
    ...ALTRE.map((p) => loadImage(p, resolve)),
    ...FOTO_RIPRESE.map((p) => loadImage(p, resolve).catch(() => undefined)),
  ]).then(() => undefined);
  return pronto;
};
