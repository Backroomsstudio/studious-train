/**
 * Prova della presentazione come la riceve Luca: ZIP scompattato in una cartella nuova,
 * aperto da file:// con la rete bloccata, su due schermi (portatile e tablet orizzontale).
 * Fallisce se ci sono errori in console, richieste verso la rete, font mancanti,
 * pagine sbagliate o una storia della galleria che non parte.
 * Uso: npm run pack && npm run shots   →   screenshot in out/shots/
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = new URL('../', import.meta.url).pathname;
const zip = `${root}out/presentazione-luca-cappellari.zip`;
const prova = `${root}out/prova-zip/`;
const shots = `${root}out/shots/`;
const out = (s) => process.stdout.write(`${s}\n`);
const FONT = ['Unbounded', 'Instrument Sans', 'IBM Plex Mono', 'Caveat'];
const SCHERMI = [
  { nome: 'portatile', width: 1440, height: 900 },
  { nome: 'tablet', width: 1180, height: 820 },
];

if (!existsSync(zip)) throw new Error('Manca lo ZIP: lancia prima `npm run pack`.');
rmSync(prova, { recursive: true, force: true });
mkdirSync(prova, { recursive: true });
mkdirSync(shots, { recursive: true });
execFileSync('unzip', ['-q', zip, '-d', prova]);
const url = `file://${prova}index.html`;

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const problemi = [];

const hud = (page) => page.evaluate(() => document.body.innerText.match(/(\d\d) \/ (\d\d)/)?.[0] ?? '');
const attendiPronta = async (page) => {
  await page.waitForFunction(() => /\d\d \/ \d\d/.test(document.body.innerText), null, { timeout: 60_000 });
  await page.waitForTimeout(1500);
};

try {
  for (const s of SCHERMI) {
    const context = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: 1 });
    // Rete bloccata: passa solo ciò che sta nella cartella.
    await context.route(/^(?!file:)/, (route) => {
      problemi.push(`${s.nome}: richiesta di rete ${route.request().url()}`);
      return route.abort();
    });
    const page = await context.newPage();
    page.on('console', (m) => m.type() === 'error' && problemi.push(`${s.nome}: console ${m.text()}`));
    page.on('pageerror', (e) => problemi.push(`${s.nome}: errore ${e.message}`));

    // Pagina N completa: si parte dalla pagina dopo e si torna indietro (l'ultima: avanti sull'ultima).
    for (const n of [1, 5, 8, 12]) {
      await page.goto(`${url}#s${n === 12 ? 12 : n + 1}`);
      await attendiPronta(page);
      await page.keyboard.press(n === 12 ? 'ArrowRight' : 'ArrowLeft');
      await page.waitForTimeout(1200);
      const atteso = `${String(n).padStart(2, '0')} / 12`;
      if ((await hud(page)) !== atteso) problemi.push(`${s.nome}: pagina ${n} mostra «${await hud(page)}»`);
      await page.screenshot({ path: `${shots}${s.nome}-p${String(n).padStart(2, '0')}.png` });
      out(`  ${s.nome} pagina ${n} ✓`);
    }

    const caricati = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
    for (const f of FONT) if (!caricati.includes(f)) problemi.push(`${s.nome}: font ${f} non caricato`);

    await page.goto(`${url}#s99`);
    await attendiPronta(page);
    if ((await hud(page)) !== '12 / 12') problemi.push(`${s.nome}: #s99 mostra «${await hud(page)}» invece dell'ultima pagina`);

    // Pagina storie: telefoni con le storie, poi galleria e una storia completa.
    await page.goto(`${url}#s8`);
    await attendiPronta(page);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `${shots}${s.nome}-p07-storie.png` });
    await page.keyboard.press('g');
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${shots}${s.nome}-galleria.png` });
    await page.getByRole('button', { name: 'Lo studio' }).click();
    await page.waitForTimeout(2500);
    const video = await page.evaluate(() => {
      const v = document.querySelector('video');
      return v ? { pronto: v.readyState, tempo: v.currentTime, errore: v.error?.code ?? null } : null;
    });
    if (!video || video.errore || video.pronto < 2 || video.tempo <= 0) problemi.push(`${s.nome}: la storia nella galleria non parte (${JSON.stringify(video)})`);
    await page.screenshot({ path: `${shots}${s.nome}-galleria-video.png` });
    out(`  ${s.nome} storie e galleria ✓`);
    await context.close();
  }
} finally {
  await browser.close();
}

if (problemi.length) {
  out(`\nProblemi (${problemi.length}):`);
  for (const p of problemi) out(`  ✗ ${p}`);
  process.exit(1);
}
out(`Tutto a posto. Screenshot in ${shots}`);
