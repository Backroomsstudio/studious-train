// Ricalca la sagoma piena del logo BR (assets/logo768.webp) e stampa i contorni da incollare in minimal/stanza.js (LOGO_V).
// Il file cromato ha buchi trasparenti dove il metallo è scuro: qui si chiudono, tranne i tre occhielli veri delle lettere.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), sharp = createRequire(import.meta.url)('sharp');
const { data, info: { width: w, height: h } } = await sharp(join(here, 'assets/logo768.webp')).extractChannel(3).raw().toBuffer({ resolveWithObject: true });
const R = 6, OCCHIELLI = [[215, 180], [400, 178], [195, 350]];
const disco = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) disco.push([x, y]);
const morf = (m, v) => { const o = new Uint8Array(w * h).fill(1 - v); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (disco.some(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < w && Y < h && m[Y * w + X] === v; })) o[y * w + x] = v; return o; };
const chiusa = morf(morf(Uint8Array.from(data, a => a > 60 ? 1 : 0), 1), 0);
const tieni = new Uint8Array(w * h), riempi = (x, y) => { const q = [y * w + x]; while (q.length) { const i = q.pop(); if (chiusa[i] || tieni[i]) continue; tieni[i] = 1; const X = i % w; if (X) q.push(i - 1); if (X < w - 1) q.push(i + 1); if (i >= w) q.push(i - w); if (i < w * (h - 1)) q.push(i + w); } };
riempi(0, 0); OCCHIELLI.forEach(p => riempi(...p));
const f = (await sharp(Buffer.from(tieni.map(v => v ? 0 : 255)), { raw: { width: w, height: h, channels: 1 } }).blur(1.6).extractChannel(0).raw().toBuffer()), at = (x, y) => f[y * w + x] - 127.5;
// marching squares con interpolazione, poi si uniscono i segmenti
const seg = new Map(), P = (x0, y0, x1, y1) => { const a = at(x0, y0), t = a / (a - at(x1, y1)); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; }, key = p => p.map(v => v.toFixed(4)).join();
for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
  const c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], s = c.map(p => at(...p) > 0), ent = [], esc = [];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (s[i] !== s[j]) (s[i] ? esc : ent).push(P(...c[i], ...c[j])); }
  esc.forEach((p, i) => seg.set(key(p), [p, ent[i]]));
}
const giri = []; while (seg.size) { let [k, v] = seg.entries().next().value; const g = []; while (v) { seg.delete(k); g.push(v[0]); k = key(v[1]); v = seg.get(k); } if (g.length > 40) giri.push(g); }
const dp = (p, e) => { let m = 0, k = 0; const [a, b] = [p[0], p.at(-1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l; if (d > m) { m = d; k = i; } } return m > e ? [...dp(p.slice(0, k + 1), e).slice(0, -1), ...dp(p.slice(k), e)] : [a, b]; };
const area = g => g.reduce((s, p, i) => { const q = g[(i + 1) % g.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const out = giri.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))).map(g => {
  const liscia = (g, n) => { for (let k = 0; k < n; k++) g = g.map((p, i) => { const a = g.at(i - 1), b = g[(i + 1) % g.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; }); return g; };
  const poco = liscia(g, 6), tanto = liscia(g, 220); // molto liscio sui tratti lunghi, poco dove ci sono punte e angoli
  let k = poco.map((p, i) => Math.min(1, Math.max(0, (Math.hypot(p[0] - tanto[i][0], p[1] - tanto[i][1]) - 1) / 1.2))); for (let n = 0; n < 12; n++) k = k.map((v, i) => (k.at(i - 1) + 2 * v + k[(i + 1) % k.length]) / 4);
  g = poco.map((p, i) => p.map((v, c) => v * k[i] + tanto[i][c] * (1 - k[i])));
  const m = g.length >> 1; return [...dp(g.slice(0, m + 1), .12).slice(0, -1), ...dp([...g.slice(m), g[0]], .12).slice(0, -1)].flatMap(p => p.map(v => Math.round(v * 10) / 10));
});
if (out.length !== 4) throw new Error('attesi 1 contorno e 3 occhielli, trovati ' + out.length);
if (process.argv[2]) await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}"><rect width="100%" height="100%" fill="#eee"/><path fill-rule="evenodd" d="${out.map(o => 'M' + o.join(' ') + 'Z').join('')}"/></svg>`)).png().toFile(process.argv[2]);
console.log(JSON.stringify(out));
