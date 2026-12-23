// Build del sito 3D: three.js (ESM) + addon + app.js in un unico script classico, così funziona anche aperto da file:// (ZIP offline).
// Uso: node build.mjs   →   dist/index.html + dist/app.js
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const T = resolve(here, '../node_modules/three');
const read = p => readFileSync(p, 'utf8');
const b64 = p => readFileSync(join(here, p)).toString('base64');

// Converte un modulo ESM "semplice" (import/export con graffe) in una funzione che restituisce le sue esportazioni.
function wrap(name, code, from) {
  const out = [];
  code = code.replace(/^import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"];?/gm, (_, list, src) => {
    const obj = from(src);
    if (!obj) return '';                       // stesso scope (addon già dichiarati prima)
    const names = list.split(',').map(s => s.trim()).filter(Boolean).map(s => s.replace(/\s+as\s+/, ': '));
    return `const { ${names.join(', ')} } = ${obj};`;
  });
  code = code.replace(/^export\s*\{([^}]*)\}(\s*from\s*['"][^'"]+['"])?;?/gm, (_, list, re) => {
    if (re) return '';                         // ri-esportazioni: le unisco dopo
    list.split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
      const [local, ext] = s.split(/\s+as\s+/); out.push(`${ext || local}: ${local}`);
    });
    return '';
  });
  if (/^\s*(import|export)\b/m.test(code)) throw new Error(name + ': import/export non gestito');
  return `const ${name} = (function () {\n${code}\nreturn { ${out.join(', ')} };\n})();\n`;
}

const core = wrap('__core', read(join(T, 'build/three.core.js')), () => null);
const mod = wrap('__mod', read(join(T, 'build/three.module.js')), () => '__core');
const addons = [
  'postprocessing/Pass.js', 'shaders/CopyShader.js', 'shaders/LuminosityHighPassShader.js', 'shaders/OutputShader.js', 'shaders/FXAAShader.js',
  'postprocessing/ShaderPass.js', 'postprocessing/MaskPass.js', 'postprocessing/EffectComposer.js',
  'postprocessing/RenderPass.js', 'postprocessing/UnrealBloomPass.js', 'postprocessing/OutputPass.js', 'postprocessing/FXAAPass.js',
  'geometries/RoundedBoxGeometry.js', 'utils/BufferGeometryUtils.js',
].map((p, i) => {
  const name = '__a' + i;
  const w = wrap(name, read(join(T, 'examples/jsm', p)), src => (src === 'three' ? 'THREE' : null));
  // le esportazioni di ogni addon diventano variabili dello scope comune
  const exp = [...w.matchAll(/return \{ ([^}]*) \};\n\}\)\(\);\n$/g)][0][1].split(',').map(s => s.split(':')[0].trim()).filter(Boolean);
  return w + `const { ${exp.join(', ')} } = ${name};\n`;
}).join('\n');

const BAKE = `if (/bake=1/.test(location.search)) {
    const pos = [], alb = [], lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
    for (const [m, list] of byMat) { if (m.transparent || (m.isMeshBasicMaterial && !m.map)) continue; list.forEach(o => { if (o.userData.rug || o.userData.ombra === 0) return; o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < .02) return; const g = geoOf(o), p = g.attributes.position.array; pos.push(p); alb.push(new Float32Array(p.length / 9).fill(m.isMeshBasicMaterial ? .05 : m.userData.a ?? lum(m.color) * (1 - m.metalness * .5))); }); }
    const j = new TextEncoder().encode(JSON.stringify({ tris: alb.reduce((s, a) => s + a.length, 0), segs, SHELL, NORM: SHELL_N, VOX, ROOM, LUCE })), pad = new Uint8Array(4); new DataView(pad.buffer).setUint32(0, j.length, true);
    fetch('/geo', { method: 'POST', body: new Blob([pad, j, ...pos, ...alb]) });
  }`;
// VARIANT=minimal: sorgenti in minimal/, solo il tour 3D di base (niente splat), uscita in dist-minimal/
const V = process.env.VARIANT === 'minimal', S = V ? 'minimal' : 'src';
const calcJs = V ? read(join(here, 'minimal/calc.js')) : ''; // listino del pacchetto, condiviso con la pagina /pacchetto/
// DEV=1: build di prova in dist-dev, non minificata, con gli agganci per bake.mjs e per le verifiche
const DEV = V && !!process.env.DEV, OUT = DEV ? 'dist-dev' : 'dist-minimal';
const IMG3D = ['assets/luce.webp', ...['parquet', 'parquet-b', 'noce', 'ciniglia', 'microfibra', 'intonaco', 'feltro', 'pelo'].map(t => `assets/tex/${t}.webp`)];
const stanzaJs = V ? read(join(here, 'minimal/stanza.js')).replace('/*__BAKE__*/', () => DEV ? BAKE : '') : '';
const app = (V ? calcJs + stanzaJs : read(join(here, 'src/splat.js'))) + read(join(here, S, 'app.js')).replace('__LOGO__', 'data:image/webp;base64,' + b64('assets/logo768.webp'))
  .replaceAll('__LUCE_V__', V ? createHash('sha1').update(Buffer.concat(IMG3D.filter(f => existsSync(join(here, f))).map(f => readFileSync(join(here, f))))).digest('hex').slice(0, 8) : '')
  .replace('/*__DEV__*/', DEV ? 'window.__br = { S, cam, R, U, comp, bloom, STOPS, buildEnv, get dpr() { return maxDpr; }, get lvl() { return lvl; } };' : '');
// ricostruzione Gaussian Splatting (splat/studio.splatb + splat/tour.json, da splatpack.py); SPLAT=test usa la stanza di prova
const sp = process.env.SPLAT === 'test' ? ['splat/test.splatb', 'splat/test-tour.json'] : ['splat/studio.splatb', 'splat/tour.json'];
const splatJs = !V && existsSync(join(here, sp[0])) ? `window.BR_SPLAT=${JSON.stringify(b64(sp[0]))};window.BR_TOUR=${read(join(here, sp[1]))};` : null;
let js = `(function () {\n'use strict';\n${core}${mod}const THREE = Object.assign({}, __core, __mod);\n${addons}\n${app}\n})();\n`;

const { minify } = require(resolve(here, '../node_modules/next/dist/compiled/terser'));
const min = DEV ? { code: js } : await minify(js, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
if (!min.code) throw new Error('terser: nessun output');

// recensioni Google: la variante vecchia usa la copia estratta a mano in src/reviews.html; la minimal (che è la home online)
// le fa scrivere a scripts/recensioni.mjs del sito online, dai suoi dati: SITO_ONLINE=<cartella sito-online del ramo live>
const [reviews, wall] = read(join(here, 'src/reviews.html')).split('<!--WALL-->');
let html = read(join(here, S, 'index.html')), rec = null;
if (V) {
  if (!process.env.SITO_ONLINE) throw new Error('VARIANT=minimal vuole SITO_ONLINE=<cartella sito-online del ramo live> per le recensioni');
  const so = resolve(process.env.SITO_ONLINE), data = JSON.parse(read(join(so, 'data/recensioni.json')));
  const core = await import(pathToFileURL(join(so, 'src/recensioni/core.mjs')).href);
  rec = h => core.applyCounters(h, data);
  html = core.applyToHtml(html, data);
}
const txt = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
// FAQ per Google: le stesse domande e risposte visibili nella sezione #faq
html = html.replace('__FAQ_LD__', () => JSON.stringify({ '@type': 'FAQPage', mainEntity: [...html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)].map(([, q, a]) => ({ '@type': 'Question', name: txt(q), acceptedAnswer: { '@type': 'Answer', text: txt(a) } })) }));
html = html
  .replace('/*__FONTS__*/', [
    `@font-face{font-family:'Cinzel';src:url(data:font/woff2;base64,${b64('assets/cinzel.woff2')}) format('woff2');font-weight:400 900;font-display:swap}`,
    `@font-face{font-family:'Montserrat';src:url(data:font/woff2;base64,${b64('assets/montserrat.woff2')}) format('woff2');font-weight:100 900;font-display:swap}`,
  ].join('\n'))
  .replaceAll('__LOGO_SM__', 'data:image/webp;base64,' + b64('assets/logo160.webp'))
  .replace('<!--REVIEWS-->', reviews).replace('<!--WALL-->', wall)
  .replace('<script src="app.js"></script>', splatJs ? '<script src="studio-data.js"></script>\n<script src="app.js"></script>' : '<script src="app.js"></script>');

// dist/ = sito completo per lo ZIP offline; artifact/ = stessa pagina senza <html>/<head> (l'artifact aggiunge il suo scheletro)
const [head, body] = html.split('<!--BODY-->');
const full = `<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n${head}</head>\n<body>${body}</body>\n</html>\n`;
for (const [dir, page] of V ? [[OUT, full]] : [['dist', full], ['artifact', head + body]]) {
  mkdirSync(join(here, dir), { recursive: true });
  writeFileSync(join(here, dir, 'app.js'), min.code);
  writeFileSync(join(here, dir, 'index.html'), page);
  cpSync(join(here, 'assets/img'), join(here, dir, 'img'), { recursive: true }); // foto del team e dello studio dal sito attuale
  if (V) cpSync(join(here, 'assets/audio'), join(here, dir, 'audio'), { recursive: true }); // il beat del tour (blackhole.mp3, dal WAV dell'utente)
  if (V) { mkdirSync(join(here, dir, 'img3d'), { recursive: true }); IMG3D.forEach(f => { if (existsSync(join(here, f))) cpSync(join(here, f), join(here, dir, 'img3d', f.split('/').pop())); else if (!DEV) throw new Error('manca ' + f + ': lancia texture.mjs e bake.mjs'); }); }
  if (splatJs) writeFileSync(join(here, dir, 'studio-data.js'), splatJs); else rmSync(join(here, dir, 'studio-data.js'), { force: true });
}
// /pacchetto/: pagina a parte «Crea il tuo pacchetto», stessa testa (stili e font) del sito, script piccolo in linea
if (V) {
  const pm = await minify(`(function () {\n'use strict';\n${calcJs}\n${read(join(here, 'minimal/pacchetto.js'))}\n})();`, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
  if (!pm.code) throw new Error('terser: nessun output per pacchetto.js');
  const pT = 'Crea il tuo pacchetto · Backrooms Studio Vicenza', pD = 'Componi il tuo pacchetto di sessioni, beat e mix: più servizi scegli, più sale lo sconto, fino al −30%.';
  // testa della home con indirizzo, titolo e descrizione di questa pagina; i dati strutturati restano solo sulla home
  const pHead = head.replace(/<title>[^<]*<\/title>/, `<title>${pT}</title>`).replaceAll('"https://backroomsstudio.it/"', '"https://backroomsstudio.it/pacchetto/"')
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?title" content=")[^"]*"/g, `$1${pT}"`).replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*"/g, `$1${pD}"`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n/, '');
  let pBody = read(join(here, 'minimal/pacchetto.html'));
  pBody = rec(pBody);
  pBody = pBody.replaceAll('__LOGO_SM__', 'data:image/webp;base64,' + b64('assets/logo160.webp')).replace('__PACK_JS__', () => pm.code);
  mkdirSync(join(here, OUT, 'pacchetto'), { recursive: true });
  writeFileSync(join(here, OUT, 'pacchetto/index.html'), full.replace(head, () => pHead).replace(body, () => pBody));
}
console.log('app.js', (min.code.length / 1024).toFixed(0) + ' KB', '· index.html', (full.length / 1024).toFixed(0) + ' KB', splatJs ? '· splat ' + (splatJs.length / 1048576).toFixed(1) + ' MB (' + sp[0] + ')' : '· senza splat');
