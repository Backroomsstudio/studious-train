// Materiali del tour (assets/tex/*.webp), generati da rumore periodico: si ripetono senza giunte e non hanno licenze.
// Uso: node texture.mjs   (serve solo se cambi un materiale; poi si rifà la build)
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire(import.meta.url)('sharp'), out = join(dirname(fileURLToPath(import.meta.url)), 'assets/tex');
mkdirSync(out, { recursive: true });

const h = (x, y, s) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const sm = t => t * t * t * (t * (t * 6 - 15) + 10), mod = (a, n) => ((a % n) + n) % n, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
// rumore a u,v ∈ [0,1) con fx × fy celle, periodico
const vn = (u, v, fx, fy, s) => { const x = u * fx, y = v * fy, X = Math.floor(x), Y = Math.floor(y), a = sm(x - X), b = sm(y - Y), g = (i, j) => h(mod(X + i, fx), mod(Y + j, fy), s); return mix(mix(g(0, 0), g(1, 0), a), mix(g(0, 1), g(1, 1), a), b); };
const fbm = (u, v, fx, fy, o, s) => { let r = 0, k = .5, t = 0; for (let i = 0; i < o; i++) { r += k * vn(u, v, fx << i, fy << i, s + i); t += k; k *= .5; } return r / t; };
const img = (n, ch, f) => { const d = Buffer.alloc(n * n * ch); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = f(x / n, y / n, x, y); for (let k = 0; k < ch; k++) d[(y * n + x) * ch + k] = cl(ch === 1 ? c : c[k]) * 255; } return sharp(d, { raw: { width: n, height: n, channels: ch } }); };
const save = (i, name, q) => i.webp({ quality: q, effort: 5 }).toFile(join(out, name));

// venatura: fibre lunghe lungo u, fiammate larghe, pori scuri
const grain = (u, v, s, L, Hh) => {
  const w = fbm(u, v, 2 * L, 3 * Hh, 3, s) - .5, a = fbm(u, v + w * .035 / Hh, 4 * L, 84 * Hh, 4, s + 11), b = vn(u, v + w * .05 / Hh, 2 * L, 13 * Hh, s + 23), p = vn(u, v, 46 * L, 640 * Hh, s + 31);
  return { t: a * .62 + (Math.sin(b * 19 + w * 9) * .5 + .5) * .38, p: cl((p - .62) * 2.4) };
};
// parquet: tessera 2,4 × 2,4 m, doghe da 20 × 120 cm
const plank = (u, v) => {
  const r = Math.floor(v * 12), off = h(r, 1, 5), pu = mod(u * 2 + off, 2), k = Math.floor(pu), fu = pu - k, fv = v * 12 - r;
  const e = Math.min(Math.min(fu, 1 - fu) * 1200, Math.min(fv, 1 - fv) * 200); // mm dal bordo
  return { id: r * 2 + k, e, g: grain(mod(u + h(r, k, 9), 1), mod(v + h(r, k, 13), 1), 100, 1, 1) };
};
const fibre = (u, v, s) => { // ciuffi di pelo: creste corte in due direzioni
  const w = fbm(u, v, 6, 6, 3, s) - .5; return cl(.5 * vn(u + w * .06, v, 40, 90, s + 3) + .5 * vn(u, v + w * .06, 90, 40, s + 4) + (fbm(u, v, 5, 5, 4, s + 9) - .5) * .9);
};
await Promise.all([
  save(img(2048, 3, (u, v) => { const p = plank(u, v), t = p.g.t, k = .88 + h(p.id, 3, 1) * .22, w = h(p.id, 4, 2), d = (1 - p.g.p * .35) * k * (p.e < 1.3 ? .35 : 1); return [mix(.33, .56, t) * d, mix(.285, .5, t) * d * mix(.97, 1.01, w), mix(.245, .45, t) * d * mix(.92, 1.03, w)]; }), 'parquet.webp', 78),
  save(img(1024, 1, (u, v) => { const p = plank(u, v); return cl(p.e / 3) * (.72 + .2 * p.g.t - .3 * p.g.p); }), 'parquet-b.webp', 80),
  save(img(1024, 3, (u, v) => { const g = grain(u, v, 300, 1, 1), t = g.t, d = 1 - g.p * .4; return [mix(.2, .42, t) * d, mix(.125, .27, t) * d, mix(.085, .185, t) * d]; }), 'noce.webp', 80),
  save(img(512, 1, (u, v) => { // ciniglia a trama grossa del divano tondo
    const w = fbm(u, v, 8, 8, 3, 41) - .5, a = Math.sin((u + w * .05) * Math.PI * 2 * 38) * Math.sin((v + w * .05) * Math.PI * 2 * 46); return .45 + a * .2 + (fbm(u, v, 24, 40, 3, 47) - .5) * .8;
  }), 'ciniglia.webp', 82),
  save(img(512, 1, (u, v) => .5 + (fbm(u, v, 4, 4, 5, 61) - .5) * .7 + (fbm(u, v, 90, 90, 2, 67) - .5) * .5), 'microfibra.webp', 82),
  save(img(512, 1, (u, v) => .5 + (fbm(u, v, 5, 5, 6, 71) - .5) * .9 + (vn(u, v, 120, 120, 73) - .5) * .25), 'intonaco.webp', 82),
  save(img(512, 1, (u, v) => .5 + (vn(u, v, 170, 170, 81) - .5) * .5 + (vn(u, v, 80, 200, 83) - .5) * .3 + (vn(u, v, 200, 80, 85) - .5) * .3), 'feltro.webp', 80),
  save(img(1024, 1, (u, v) => fibre(u, v, 91)), 'pelo.webp', 80),
]);
console.log('texture in', out);
