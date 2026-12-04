// Uso: node render.js <file.html> <cartella-output> [png|jpg]
// Fa uno screenshot di ogni elemento .frame e lo salva come <data-out>.png (o .jpg)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const [html, out, fmt = 'png'] = process.argv.slice(2);
  if (!html || !out || !['png', 'jpg'].includes(fmt)) {
    console.error('Uso: node render.js <file.html> <cartella-output> [png|jpg]');
    process.exit(1);
  }
  const shot = fmt === 'jpg' ? { type: 'jpeg', quality: 92 } : { type: 'png' };
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(html));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  const frames = await page.$$('.frame');
  for (const f of frames) {
    const name = await f.getAttribute('data-out');
    await f.screenshot({ path: path.join(out, `${name}.${fmt}`), ...shot });
    console.log('ok', name);
  }
  const missing = await page.evaluate(() =>
    [...document.fonts].filter((x) => x.status !== 'loaded').map((x) => `${x.family} ${x.weight} ${x.status}`)
  );
  if (missing.length) console.log('FONT non caricati:', missing.join(', '));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
