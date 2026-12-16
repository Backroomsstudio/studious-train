/**
 * Riprese del sito pubblicato per il reel verticale (public/assets/reel/).
 *
 * - Clip a orologio controllato: il tempo del sito avanza di 1/30 s per fotogramma, così il 3D
 *   resta fluido anche se ogni fotogramma ci mette secondi a essere disegnato.
 * - Solo richieste GET: tutto il resto viene annullato, quindi nessuno slot e nessun dato
 *   finisce nel calendario o nelle email dello studio.
 * - Aggiorna src/reel/datiSito.json con voto e recensioni letti dalla home.
 *
 * Uso: npm run riprese              (salta i file già presenti)
 *      npm run riprese -- --forza   (rifà tutto)
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { leggiVoto } from '../src/reel/voto.ts';

const SITO = 'https://www.backroomsstudio.it';
const FPS = 30;
const PASSO_MS = 1000 / FPS;
const ASSESTAMENTO_MS = 1500;
const VIEWPORT = { width: 390, height: 844 };
const SCALA = 2;

const root = new URL('../', import.meta.url);
const cartella = new URL('public/assets/reel/', root).pathname;
const forza = process.argv.includes('--forza');
const out = (s) => process.stdout.write(`${s}\n`);
mkdirSync(cartella, { recursive: true });

const ffmpeg = (args) => {
  const r = spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', ...args], { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg non riuscito: ${args.join(' ')}`);
};

const daFare = (file) => forza || !existsSync(join(cartella, file));

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

const nuovaPagina = async ({ orologio }) => {
  const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: SCALA, isMobile: true, hasTouch: true, locale: 'it-IT' });
  const page = await ctx.newPage();
  await page.route('**/*', (r) => (r.request().method() === 'GET' ? r.continue() : r.abort()));
  if (orologio) await page.clock.install();
  return page;
};

const clicca = (page, selettore) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) throw new Error(`Non trovo ${s}`);
    el.click();
  }, selettore);

/** Registra `fotogrammi` fotogrammi; `azione(i)` può cliccare o scorrere prima di ciascuno. */
const registra = async (page, file, fotogrammi, azione) => {
  const tmp = mkdtempSync(join(tmpdir(), 'riprese-'));
  try {
    for (let i = 0; i < fotogrammi; i++) {
      await azione?.(i);
      await page.clock.runFor(PASSO_MS);
      await page.screenshot({ path: join(tmp, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (i % 30 === 29) out(`  ${file}: ${i + 1}/${fotogrammi}`);
    }
    ffmpeg(['-framerate', String(FPS), '-i', join(tmp, 'f%04d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(cartella, file)]);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
};

const morbido = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

const homeConOrologio = async () => {
  const page = await nuovaPagina({ orologio: true });
  await page.goto(`${SITO}/`, { waitUntil: 'load', timeout: 90_000 });
  await page.clock.runFor(ASSESTAMENTO_MS);
  return page;
};

try {
  // Home: il 3D dell'ingresso, poi scorre fino ai servizi.
  if (daFare('home.mp4')) {
    const page = await homeConOrologio();
    const SCORRI = 1500;
    await registra(page, 'home.mp4', 4 * FPS, (i) =>
      page.evaluate((y) => window.scrollTo(0, y), Math.round(SCORRI * morbido((i - 45) / 75))),
    );
    await page.context().close();
  }

  // Tour 3D: si entra, si passa alla tappa dopo, si cambiano i LED.
  if (daFare('tour.mp4')) {
    const page = await homeConOrologio();
    await page.getByText('Entra in 3D').first().click();
    const AZIONI = {
      70: '[aria-label="Tappa successiva"]',
      150: '[aria-label="LED viola"]',
      195: '[aria-label="LED blu"]',
    };
    await registra(page, 'tour.mp4', 8 * FPS, async (i) => {
      if (AZIONI[i]) await clicca(page, AZIONI[i]);
    });
    await page.context().close();
  }

  // Poster delle clip: dicono alle scene che la ripresa c'è (se manca, il render non si ferma).
  for (const [clip, a] of [['home', 0], ['tour', 1]]) {
    const mp4 = join(cartella, `${clip}.mp4`);
    if (existsSync(mp4) && daFare(`${clip}.jpg`)) ffmpeg(['-ss', String(a), '-i', mp4, '-frames:v', '1', '-q:v', '3', join(cartella, `${clip}.jpg`)]);
  }

  // Foto: pagine senza orologio finto, si aspetta che si carichino.
  const FOTO = [
    { file: 'prenota.jpg', url: '/prenota/' },
    { file: 'calendario.jpg', url: '/prenota/?servizio=prova', attendi: 'text=/liberi|libero/' },
    { file: 'pacchetto.jpg', url: '/pacchetto/' },
    { file: 'landing-voce.jpg', url: '/registrazione-voce-vicenza/' },
    { file: 'landing-mix.jpg', url: '/mix-e-master-vicenza/' },
    { file: 'landing-produzione.jpg', url: '/produzione-musicale-vicenza/' },
    { file: 'recensioni.jpg', url: '/', scorri: '#recensioni' },
  ];
  // Una foto che non riesce non ferma le altre: il reel funziona anche senza.
  for (const f of FOTO.filter((x) => daFare(x.file))) {
    const page = await nuovaPagina({ orologio: false });
    try {
      await page.goto(`${SITO}${f.url}`, { waitUntil: 'networkidle', timeout: 90_000 });
      // Solo elementi visibili: la pagina tiene nascosti avvisi con parole simili.
      if (f.attendi) await page.locator(`${f.attendi} >> visible=true`).first().waitFor({ timeout: 30_000 });
      if (f.scorri) await page.locator(`${f.scorri} >> visible=true`).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(2500);
      await page.screenshot({ path: join(cartella, f.file), type: 'jpeg', quality: 88 });
      out(`  foto ${f.file} ← ${f.url}`);
    } catch (e) {
      out(`  foto ${f.file} non riuscita (${e instanceof Error ? e.message.split('\n')[0] : e}): il reel la salta`);
    } finally {
      await page.context().close();
    }
  }

  // Voto e recensioni, letti dalla home.
  const page = await nuovaPagina({ orologio: false });
  await page.goto(`${SITO}/`, { waitUntil: 'load', timeout: 90_000 });
  const dati = leggiVoto(await page.evaluate(() => document.body.innerText));
  await page.context().close();
  if (dati) {
    const oggi = new Date().toISOString().slice(0, 10);
    writeFileSync(new URL('src/reel/datiSito.json', root), `${JSON.stringify({ ...dati, letto: oggi }, null, 2)}\n`);
    out(`Dal sito: ${dati.voto} · ${dati.recensioni} recensioni`);
  } else {
    out('Attenzione: la scritta del voto sulla home è cambiata, restano i valori salvati in src/reel/datiSito.json');
  }
} finally {
  await browser.close();
}
out(`Riprese pronte in ${cartella}`);
