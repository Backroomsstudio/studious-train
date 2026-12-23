// Calcola la luce del tour con il ray tracing (luce diretta + 2 rimbalzi) e la salva in assets/luce.webp.
// Uso: SITO_ONLINE=<cartella sito-online> node bake.mjs   →  poi rifare la build. FAST=1 = anteprima veloce, più rumorosa.
// Fa una build di prova (dist-dev), la apre in Edge senza finestra per farsi dare la geometria, poi lavora con tutti i core tranne due, a priorità bassa.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createServer } from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const here = dirname(fileURLToPath(import.meta.url)), LMAX = 6, BOUNCES = 2;

if (!isMainThread) {
  const { pos, alb, segs, jobs, next, out, q } = workerData;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  const bvh = new MeshBVH(geo, { indirect: true }), A = new Float32Array(alb), O = new Float32Array(out), N = new Int32Array(next), ray = new THREE.Ray(), DS = THREE.DoubleSide;
  let s0 = 1; const rnd = () => { s0 = (s0 + 0x6D2B79F5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // luci: gruppi [LED, bianca] di segmenti corti
  const G = [0, 1].map(w => segs.filter(s => s[6] === w && s[7] > 0)), cdf = G.map(g => new Float32Array(g.length));
  const cast = (ox, oy, oz, dx, dy, dz, far) => { ray.origin.set(ox, oy, oz); ray.direction.set(dx, dy, dz); return bvh.raycastFirst(ray, DS, 0, far); };
  // irradianza diretta in p (normale n) dal gruppo w con ns raggi; con acc raccoglie invece le armoniche per i punti della griglia
  const direct = (px, py, pz, nx, ny, nz, w, ns, acc) => {
    const g = G[w], c = cdf[w]; let tot = 0;
    for (let i = 0; i < g.length; i++) { const s = g[i], x = (s[0] + s[3]) / 2 - px, y = (s[1] + s[4]) / 2 - py, z = (s[2] + s[5]) / 2 - pz; tot += s[7] * s[8] / (x * x + y * y + z * z + .06); c[i] = tot; }
    let E = 0; const r0 = rnd();
    for (let k = 0; k < ns; k++) {
      const t = (k + r0) / ns * tot; let a = 0, b = g.length - 1; while (a < b) { const m = (a + b) >> 1; if (c[m] < t) a = m + 1; else b = m; }
      const s = g[a], pdf = (c[a] - (a ? c[a - 1] : 0)) / tot, ux = (s[3] - s[0]) / s[8], uy = (s[4] - s[1]) / s[8], uz = (s[5] - s[2]) / s[8], tp = (px - s[0]) * ux + (py - s[1]) * uy + (pz - s[2]) * uz;
      let x = s[0] + ux * tp - px, y = s[1] + uy * tp - py, z = s[2] + uz * tp - pz; const D = Math.max(.012, Math.sqrt(x * x + y * y + z * z)), ta = Math.atan(-tp / D), tb = Math.atan((s[8] - tp) / D), tt = D * Math.tan(ta + (tb - ta) * rnd());
      x += ux * tt; y += uy * tt; z += uz * tt;
      const d2 = x * x + y * y + z * z, d = Math.sqrt(d2) || 1e-4; x /= d; y /= d; z /= d; const cs = acc ? 1 : x * nx + y * ny + z * nz; if (cs <= 0) continue;
      const ax = ux * x + uy * y + uz * z, e = s[7] * Math.sqrt(Math.max(0, 1 - ax * ax)) * (tb - ta) / D / pdf / ns;
      if (d > .03 && cast(px, py, pz, x, y, z, d - .012)) continue;
      if (acc) { acc[0] += e / 4; acc[1] += e * x / 2; acc[2] += e * y / 2; acc[3] += e * z / 2; } else E += e * cs;
    }
    return E;
  };
  // radianza che arriva da una direzione: [LED, bianca]
  const L = [0, 0]; let back = false, dist = 0;
  const trace = (px, py, pz, dx, dy, dz) => {
    let k = 1; L[0] = L[1] = 0; back = false; dist = 9;
    for (let b = 0; b < BOUNCES; b++) {
      const h = cast(px, py, pz, dx, dy, dz, 20); if (!h) return; let { x: nx, y: ny, z: nz } = h.face.normal; if (!b) { dist = h.distance; back = nx * dx + ny * dy + nz * dz > 0; } if (nx * dx + ny * dy + nz * dz > 0) { nx = -nx; ny = -ny; nz = -nz; }
      px += dx * h.distance + nx * .003; py += dy * h.distance + ny * .003; pz += dz * h.distance + nz * .003; k *= A[h.faceIndex];
      for (let w = 0; w < 2; w++) L[w] += Math.min(6, k / Math.PI * direct(px, py, pz, nx, ny, nz, w, 1));
      const r = Math.sqrt(rnd()), f = rnd() * 6.2832, sg = nz >= 0 ? 1 : -1, a = -1 / (sg + nz), bb = nx * ny * a, lx = r * Math.cos(f), ly = r * Math.sin(f), lz = Math.sqrt(1 - r * r);
      dx = lx * (1 + sg * nx * nx * a) + ly * bb + lz * nx; dy = lx * sg * bb + ly * (sg + ny * ny * a) + lz * ny; dz = -lx * sg * nx - ly * ny + lz * nz;
    }
  };
  for (;;) {
    const j = Atomics.add(N, 0, 1); if (j >= jobs.length) break; const J = jobs[j]; s0 = j * 7919 + 13;
    if (J.k === 's') { // riga di una superficie
      const { o, u, v, n, w, h, L: len, off, y } = J, sg = n[2] >= 0 ? 1 : -1, a = -1 / (sg + n[2]), bb = n[0] * n[1] * a, m = q.dirs;
      for (let x = 0; x < w; x++) {
        const U = (x + .5) / w * len[0], Vv = (y + .5) / h * len[1], p = [0, 1, 2].map(i => o[i] + u[i] * U + v[i] * Vv + n[i] * J.lift); let ao = 0; const E = [0, 0];
        for (let i = 0; i < m; i++) for (let k = 0; k < m; k++) { const r = Math.sqrt((i + rnd()) / m), f = (k + rnd()) / m * 6.2832, lx = r * Math.cos(f), ly = r * Math.sin(f), lz = Math.sqrt(Math.max(0, 1 - r * r)); trace(p[0], p[1], p[2], lx * (1 + sg * n[0] * n[0] * a) + ly * bb + lz * n[0], lx * sg * bb + ly * (sg + n[1] * n[1] * a) + lz * n[1], -lx * sg * n[0] - ly * n[1] + lz * n[2]); E[0] += L[0]; E[1] += L[1]; ao += Math.min(1, dist / .6); }
        const i = (off + y * w + x) * 3, c = Math.PI / (m * m); O[i] = E[1] * c + direct(...p, ...n, 1, q.wall || q.dir); O[i + 1] = E[0] * c + direct(...p, ...n, 0, q.wall || q.dir); O[i + 2] = ao / (m * m);
      }
    } else { // strato della griglia
      const [nx, ny, nz] = J.vox, c = J.cell;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const px = J.min[0] + (x + .5) * c[0], py = J.min[1] + (y + .5) * c[1], pz = J.min[2] + (J.z + .5) * c[2], ac = [[0, 0, 0, 0], [0, 0, 0, 0]], n = q.sph; let bk = 0; const r0 = rnd();
        for (let i = 0; i < n; i++) { const Z = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - Z * Z), f = (i * .61803399 + r0) * 6.2831853, dx = r * Math.cos(f), dz = r * Math.sin(f); trace(px, py, pz, dx, Z, dz); if (back) bk++; for (let w = 0; w < 2; w++) { const l = L[w] * 4 * Math.PI / n; ac[w][0] += l / 4; ac[w][1] += l * dx / 2; ac[w][2] += l * Z / 2; ac[w][3] += l * dz / 2; } }
        for (let w = 0; w < 2; w++) direct(px, py, pz, 0, 0, 0, w, q.dir, ac[w]);
        const o = J.off + ((J.z * ny + y) * nx + x) * 9; O.set(ac[1], o); O.set(ac[0], o + 4); O[o + 8] = bk / n > .3 ? 0 : 1;
      }
    }
  }
  parentPort.postMessage('ok');
} else {
  const t0 = Date.now(), sharp = createRequire(import.meta.url)('sharp'), dist = join(here, 'dist-dev');
  const b = spawnSync(process.execPath, [join(here, 'build.mjs')], { env: { ...process.env, VARIANT: 'minimal', DEV: '1' }, stdio: 'inherit' }); if (b.status) process.exit(1);
  // geometria da Edge: la pagina di prova la manda qui con una POST
  const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync), prof = mkdtempSync(join(os.tmpdir(), 'br-bake-'));
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp' };
  const dump = await new Promise((ok, ko) => {
    let pr; const srv = createServer((rq, rs) => {
      if (rq.method === 'POST') { const c = []; rq.on('data', d => c.push(d)).on('end', () => { rs.end(); srv.close(); srv.closeAllConnections(); pr.kill(); clearTimeout(to); ok(Buffer.concat(c)); }); return; }
      const f = normalize(join(dist, decodeURIComponent(rq.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html'))); if (!f.startsWith(dist + sep) || !existsSync(f)) { rs.statusCode = 404; return rs.end(); } rs.setHeader('content-type', T[extname(f)] || 'application/octet-stream'); rs.end(readFileSync(f));
    }).listen(0, '127.0.0.1', () => { pr = spawn(edge, ['--headless', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-first-run', '--user-data-dir=' + prof, `http://127.0.0.1:${srv.address().port}/?bake=1`], { stdio: 'ignore' }); });
    const to = setTimeout(() => { pr.kill(); srv.close(); srv.closeAllConnections(); ko(new Error('Edge non ha mandato la geometria in 60 s')); }, 60000);
  });
  try { rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* cartella temporanea ancora in uso: la pulisce Windows */ }
  const hl = dump.readUInt32LE(0), M = JSON.parse(dump.subarray(4, 4 + hl)), nt = M.tris, body = dump.subarray(4 + hl);
  const sab = n => new SharedArrayBuffer(n), pos = sab(nt * 36), alb = sab(nt * 4); new Uint8Array(pos).set(body.subarray(0, nt * 36)); new Uint8Array(alb).set(body.subarray(nt * 36, nt * 40));
  const segs = []; M.segs.forEach(s => { const l = Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]), n = Math.max(1, Math.ceil(l / .5)); for (let i = 0; i < n; i++) segs.push([0, 1, 2].map(k => s[k] + (s[k + 3] - s[k]) * i / n).concat([0, 1, 2].map(k => s[k] + (s[k + 3] - s[k]) * (i + 1) / n), s[6], s[7], l / n)); });
  const { SHELL, NORM, VOX, ROOM, LUCE } = M, jobs = []; let off = 0;
  for (const k in SHELL) { const r = SHELL[k]; r.off = off; for (let y = 0; y < r.h; y++) jobs.push({ k: 's', ...r, n: NORM[k], y, off, lift: k === 'floor' ? .036 : .004 }); off += r.w * r.h; }
  const vo = off * 3, cell = [0, 1, 2].map(i => (ROOM.max[i] - ROOM.min[i]) / VOX[i]); for (let z = 0; z < VOX[2]; z++) jobs.push({ k: 'v', z, vox: VOX, min: ROOM.min, cell, off: vo });
  jobs.sort((a, b) => (b.k === 'v') - (a.k === 'v'));
  const out = sab((vo + VOX[0] * VOX[1] * VOX[2] * 9) * 4), next = sab(4), q = process.env.FAST ? { dirs: 5, dir: 8, sph: 48 } : { dirs: 9, dir: 24, wall: 120, sph: 160 }, nw = Math.max(1, os.cpus().length - 2);
  os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL);
  console.log(`${nt} triangoli · ${segs.length} luci · ${off} punti superficie · ${nw} thread · geometria in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await Promise.all(Array.from({ length: nw }, () => new Promise((ok, ko) => new Worker(fileURLToPath(import.meta.url), { workerData: { pos, alb, segs, jobs, next, out, q } }).on('message', ok).on('error', ko))));
  const O = new Float32Array(out), { W, H, per, vh, full } = LUCE, im = Buffer.alloc(W * full * 3), enc = v => Math.min(255, Math.round(Math.sqrt(Math.max(0, v) / LMAX) * 255));
  for (const k in SHELL) { // le macchie larghe: due passate a grana grossa, solo tra valori simili
    const { w, h, off: o } = SHELL[k];
    for (const st of [2, 3]) { const src = O.slice(o * 3, (o + w * h) * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { const v0 = src[(y * w + x) * 3 + c]; let s = 0, t = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = x + i * st, b2 = y + j * st; if (a < 0 || b2 < 0 || a >= w || b2 >= h) continue; const v = src[(b2 * w + a) * 3 + c], wt = Math.exp(-(i * i + j * j) / 3 - ((v - v0) / (.35 * (v0 + v) / 2 + .03)) ** 2); s += v * wt; t += wt; } O[(o + y * w + x) * 3 + c] = s / t; } }
  }
  for (const k in SHELL) { // filtro che toglie il rumore ma tiene i bordi delle ombre, poi un margine di 2 pixel
    const { w, h, x: X, y: Y, off: o } = SHELL[k], g = (x, y, c) => O[(o + y * w + x) * 3 + c];
    for (let y = -2; y < h + 2; y++) for (let x = -2; x < w + 2; x++) { const cx = Math.min(w - 1, Math.max(0, x)), cy = Math.min(h - 1, Math.max(0, y)); for (let c = 0; c < 3; c++) { const v0 = g(cx, cy, c); let s = 0, t = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = cx + i, b2 = cy + j; if (a < 0 || b2 < 0 || a >= w || b2 >= h) continue; const v = g(a, b2, c), wt = Math.exp(-(i * i + j * j) / 3) * Math.exp(-(((v - v0) / (.3 * (v0 + v) / 2 + .02)) ** 2)); s += v * wt; t += wt; } im[((Y + y) * W + X + x) * 3 + c] = c === 2 ? Math.round(Math.min(1, s / t) * 255) : enc(s / t); } }
  }
  const [nx, ny, nz] = VOX, id = (x, y, z) => vo + ((z * ny + y) * nx + x) * 9; let bad = 1, first = 0;
  for (let it = 0; it < 12 && bad; it++) { bad = 0; const fix = []; for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const o = id(x, y, z); if (O[o + 8]) continue; bad++; const s = new Array(8).fill(0); let n = 0; for (const [a, b2, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + a, Y = y + b2, Z = z + c; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const p = id(X, Y, Z); if (O[p + 8]) { n++; for (let k = 0; k < 8; k++) s[k] += O[p + k]; } } if (n) fix.push([o, s.map(v => v / n)]); } fix.forEach(([o, s]) => { O.set(s, o); O[o + 8] = 1; }); if (!it) first = bad; }
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const o = id(x, y, z), px = (z % per) * nx + x, py = H + Math.floor(z / per) * ny + y, c = []; for (let g = 0; g < 2; g++) { const e = O[o + g * 4]; c.push(enc(e)); for (let k = 1; k < 4; k++) c.push(Math.round(Math.min(1, Math.max(-1, e > 1e-6 ? O[o + g * 4 + k] / (2 * e) : 0)) * 127 + 128)); } c.forEach((v, k) => (im[((py + vh * Math.floor(k / 3)) * W + px) * 3 + k % 3] = v)); }
  if (!O.every(Number.isFinite)) throw new Error('valori non validi nella luce');
  await sharp(im, { raw: { width: W, height: full, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(join(here, 'assets/luce.webp'));
  console.log(`luce.webp ${W}×${full} · ${first} punti dentro gli oggetti, riempiti · ${((Date.now() - t0) / 1000).toFixed(0)} s in tutto`);
}
