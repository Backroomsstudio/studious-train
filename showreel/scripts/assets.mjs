/**
 * Prepara le risorse reali dello showreel.
 * - Copia foto dello studio, grafiche delle dirette e musica dal resto del repository in public/assets/
 *   (cartella rigenerabile, fuori da git).
 * - Cattura gli screenshot del sito pubblicato in public/shots/ (versionati) se mancano, o sempre con --shots.
 * Uso: npm run assets   ·   npm run assets -- --shots
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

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
];

for (const [from, to] of COPIE) {
  const src = new URL(from, repo);
  const dst = new URL(to, root);
  if (!existsSync(src)) {
    out(`  ! manca ${from}`);
    continue;
  }
  mkdirSync(new URL('.', dst), { recursive: true });
  copyFileSync(src, dst);
}
out(`Copiate ${COPIE.length} risorse in public/assets/`);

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
