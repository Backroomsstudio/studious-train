/**
 * Prepara le risorse reali dello showreel.
 * - Copia foto dello studio, grafiche delle dirette e musica dal resto del repository in public/assets/
 *   (cartella rigenerabile, fuori da git).
 * - Converte le storie video da media/storie/<id>.mp4 (fuori da git) in public/assets/storie/,
 *   720×1280 (gli originali sono già 9:16) con avvio rapido, più un poster al secondo `da` di ciascuna (vedi media.storie nel config)
 *   e, per le storie di `storieInVideo`, un tratto breve di 8 s a 360×640 per i telefoni della presentazione.
 * - Cattura gli screenshot del sito pubblicato in public/shots/ (versionati) se mancano, o sempre con --shots.
 * Uso: npm run assets   ·   npm run assets -- --shots
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { config } from '../src/data/presentationConfig.ts';

const root = new URL('../', import.meta.url);
const repo = new URL('../../', import.meta.url);
const out = (s) => process.stdout.write(`${s}\n`);

const COPIE = [
  ...['studio-room', 'studio-desk', 'studio-lounge', 'studio-engineer', 'studio-mic1', 'studio-logo-wall'].map((n) => [
    `sito-online/public/img/${n}.webp`,
    `public/assets/img/${n}.webp`,
  ]),
  ...['regia', 'battle-battle', 'gara-albero', 'podcast', 'verticale', 'regia-goal'].map((n) => [
    `overlay-live/mockup/${n}.jpg`,
    `public/assets/dirette/${n}.jpg`,
  ]),
  ['sito-online/public/audio/blackhole.mp3', 'public/assets/audio/musica.mp3'],
  // Font in binario per il testo 3D estruso del reel verticale.
  ['showreel/node_modules/@fontsource/unbounded/files/unbounded-latin-800-normal.woff', 'public/assets/fonts/unbounded-800.woff'],
  // La voce registrata, se c'è (fuori da git come le storie).
  ['showreel/media/voce.mp3', 'public/assets/audio/voce.mp3', { facoltativo: true }],
];

let copiate = 0;
for (const [from, to, { facoltativo = false } = {}] of COPIE) {
  const src = new URL(from, repo);
  const dst = new URL(to, root);
  if (!existsSync(src)) {
    if (!facoltativo) out(`  ! manca ${from}`);
    continue;
  }
  mkdirSync(new URL('.', dst), { recursive: true });
  copyFileSync(src, dst);
  copiate += 1;
}
out(`Copiate ${copiate} risorse in public/assets/`);

// ffmpeg incluso in Remotion: funziona anche senza ffmpeg installato.
const ffmpeg = (args) => execFileSync('npx', ['remotion', 'ffmpeg', '-v', 'error', '-y', ...args], { stdio: 'inherit' });
const piuVecchio = (a, b) => !existsSync(a) || statSync(a).mtimeMs < statSync(b).mtimeMs;
mkdirSync(new URL('public/assets/storie/', root), { recursive: true });
let storie = 0;
for (const s of config.media.storie) {
  const src = new URL(`media/storie/${s.id}.mp4`, root).pathname;
  if (!existsSync(src)) {
    out(`  ! manca media/storie/${s.id}.mp4: il telefono mostrerà uno schermo pieno`);
    continue;
  }
  const video = new URL(`public/${s.file}`, root).pathname;
  const poster = new URL(`public/${s.poster}`, root).pathname;
  if (piuVecchio(video, src)) {
    ffmpeg(['-i', src, '-vf', 'scale=720:1280',
      '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', video]);
  }
  if (piuVecchio(poster, src)) ffmpeg(['-ss', String(s.da), '-i', video, '-frames:v', '1', '-q:v', '3', poster]);
  // Tratto breve e leggero per i telefoni della presentazione, che lo incorpora nel file html.
  const breve = video.replace(/\.mp4$/, '-breve.mp4');
  if (config.media.storieInVideo.includes(s.id) && piuVecchio(breve, src)) {
    ffmpeg(['-ss', String(s.da), '-t', '8', '-i', video, '-vf', 'scale=360:640', '-an', '-c:v', 'libx264', '-preset', 'medium',
      '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', breve]);
  }
  storie += 1;
}
out(`Storie pronte: ${storie} di ${config.media.storie.length} in public/assets/storie/`);

const SITO = 'https://backroomsstudio.it';
const SHOTS = [
  { file: 'home-desktop.jpg', url: `${SITO}/`, viewport: { width: 1440, height: 900 }, scale: 1, wait: 6000 },
  { file: 'prenota-mobile.jpg', url: `${SITO}/prenota/`, viewport: { width: 390, height: 844 }, scale: 2, wait: 5000 },
  { file: 'pacchetto-mobile.jpg', url: `${SITO}/pacchetto/`, viewport: { width: 390, height: 844 }, scale: 2, wait: 6000 },
];

const forza = process.argv.includes('--shots');
const daFare = SHOTS.filter((s) => forza || !existsSync(new URL(`public/shots/${s.file}`, root)));
if (daFare.length) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  try {
    for (const s of daFare) {
      const page = await browser.newPage({ viewport: s.viewport, deviceScaleFactor: s.scale });
      await page.goto(s.url, { waitUntil: 'networkidle', timeout: 60_000 });
      await page.waitForTimeout(s.wait);
      await page.screenshot({ path: new URL(`public/shots/${s.file}`, root).pathname, type: 'jpeg', quality: 86 });
      await page.close();
      out(`  screenshot ${s.file} ← ${s.url}`);
    }
  } finally {
    await browser.close();
  }
}
out('Risorse pronte.');
