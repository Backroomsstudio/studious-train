/**
 * Presentazione offline in un file ZIP da aprire con doppio clic, senza rete.
 * - Rifà la build (un solo file JS, font e immagini incorporati: vedi vite.config.ts).
 * - Mette JS e CSS dentro index.html: da file:// un browser non carica moduli JS da altri file.
 * - Aggiunge le storie complete in storie/ (la galleria le apre in un video normale).
 * Uso: npm run pack   →   out/presentazione-luca-cappellari.zip
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { config } from '../src/data/presentationConfig.ts';

const root = new URL('../', import.meta.url).pathname;
const out = (s) => process.stdout.write(`${s}\n`);
const NOME = 'presentazione-luca-cappellari';
const cartella = `${root}out/${NOME}/`;
const zip = `${root}out/${NOME}.zip`;

execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' });

const assets = `${root}dist/assets/`;
const file = (ext) => {
  const trovati = readdirSync(assets).filter((f) => f.endsWith(ext));
  if (trovati.length !== 1) throw new Error(`Attesi un solo ${ext} in dist/assets, trovati ${trovati.length}: ${trovati.join(', ')}`);
  return readFileSync(`${assets}${trovati[0]}`, 'utf8');
};
// Un "</script" dentro il codice chiuderebbe il tag: va spezzato (resta lo stesso testo per JS).
const js = file('.js').replace(/<\/script/gi, '<\\/script');
const css = file('.css').replace(/<\/style/gi, '<\\/style');

let html = readFileSync(`${root}dist/index.html`, 'utf8');
const prima = html;
html = html.replace(/<script type="module" crossorigin src="\.\/assets\/[^"]+\.js"><\/script>/, () => `<script type="module">${js}</script>`);
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/assets\/[^"]+\.css">/, () => `<style>${css}</style>`);
if (html === prima || /\.\/assets\//.test(html.replace(js, '').replace(css, ''))) {
  throw new Error('index.html di dist ha una forma inattesa: JS o CSS non incorporati.');
}

rmSync(cartella, { recursive: true, force: true });
rmSync(zip, { force: true });
mkdirSync(`${cartella}storie/`, { recursive: true });
writeFileSync(`${cartella}index.html`, html);

let storie = 0;
for (const s of config.media.storie) {
  const src = `${root}public/${s.file}`;
  if (!existsSync(src)) {
    out(`  ! manca ${s.file}: nella galleria non partirà (npm run assets)`);
    continue;
  }
  copyFileSync(src, `${cartella}storie/${s.id}.mp4`);
  storie += 1;
}

writeFileSync(
  `${cartella}LEGGIMI.txt`,
  [
    'PRESENTAZIONE · LUCA CAPPELLARI',
    '',
    'Apri index.html con Chrome, Edge o Safari. Non serve internet.',
    'Tieni la cartella storie accanto a index.html.',
    '',
    'Avanti: tocco, clic, spazio, freccia destra, swipe verso sinistra.',
    'Indietro: freccia sinistra, swipe verso destra.',
    'Puntini in basso: vai a una pagina.',
    'S: sottotitoli. F: schermo intero. G (pagina storie): galleria delle storie.',
    'Variante di settore: aggiungi ?settore=meccanica, ?settore=oreficeria o ?settore=ospitalita all\'indirizzo.',
    '',
  ].join('\n'),
);

execFileSync('zip', ['-q', '-r', '-X', zip, '.'], { cwd: cartella });
const mb = (readFileSync(zip).length / 1024 / 1024).toFixed(1);
out(`Presentazione: ${zip} (${mb} MB, ${storie} storie)`);
