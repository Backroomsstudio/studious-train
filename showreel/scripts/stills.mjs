/**
 * Fotogrammi di controllo: uno per pagina (all'80% della pagina) in out/stills/, più un foglio unico.
 * Uso: npm run still                      → tutte le pagine, metà risoluzione
 *      npm run still -- --t=21.5,33        → secondi precisi
 *      npm run still -- --scale=1          → piena risoluzione
 *      npm run still -- --comp=Verticale   → reel 9:16, un fotogramma per momento (out/stills-reel/)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const root = new URL('../', import.meta.url).pathname;
const arg = (name, def) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? def;
const scale = Number(arg('scale', '0.5'));
const settore = arg('settore', 'misto');
const CHROME = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = existsSync(CHROME) ? { browserExecutable: CHROME, chromiumOptions: { gl: 'swangle' } } : {};

// Inizio e fine delle 12 pagine del 16:9 (dallo storyboard).
const PAGINE = [
  ['chi-sono', 0, 15], ['studio', 15, 20], ['prenotazioni', 20, 27], ['automazioni', 27, 33],
  ['dirette', 33, 40], ['siti-3d', 40, 47.5], ['storie', 47.5, 55], ['presentazioni', 55, 62.5],
  ['su-misura', 62.5, 70], ['valore', 70, 77], ['processo', 77, 84], ['contatti', 84, 90],
];
const comp = arg('comp', 'Showreel16x9');
const verticale = comp === 'Verticale';
const MOMENTI_REEL = Array.from({ length: 30 }, (_, i) => [`m${String(i + 1).padStart(2, '0')}`, i * 2 + 1.3]);
const tempi = arg('t', null)
  ? arg('t').split(',').map((s, i) => [`t${i}`, Number(s)])
  : verticale ? MOMENTI_REEL : PAGINE.map(([p, a, b]) => [p, a + (b - a) * 0.8]);

const out = `${root}out/${verticale ? 'stills-reel' : 'stills'}/`;
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: `${root}src/remotion/index.ts`, publicDir: `${root}public` });
const inputProps = { settore, bozza: false };
const composition = await selectComposition({ serveUrl, id: comp, inputProps, ...browser });
const files = [];
for (const [i, [nome, sec]] of tempi.entries()) {
  const file = `${out}${String(i + 1).padStart(2, '0')}-${nome}.png`;
  await renderStill({ composition, serveUrl, output: file, frame: Math.round(sec * 30), scale, inputProps, ...browser });
  files.push(file);
  process.stdout.write(`  ${nome} @ ${sec}s → ${file}\n`);
}
if (files.length > 1) {
  const cols = Math.min(verticale ? 6 : 4, files.length);
  const inputs = files.flatMap((f) => ['-i', f]);
  const filter = `${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${files
    .map((_, i) => `${(i % cols) === 0 ? '0' : Array.from({ length: i % cols }, () => 'w0').join('+')}_${Math.floor(i / cols) === 0 ? '0' : Array.from({ length: Math.floor(i / cols) }, () => 'h0').join('+')}`)
    .join('|')}:fill=white`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filter, `${out}foglio.jpg`]);
  process.stdout.write(`Foglio: ${out}foglio.jpg\n`);
}
