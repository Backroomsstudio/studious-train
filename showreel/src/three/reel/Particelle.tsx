import { useMemo } from 'react';
import * as THREE from 'three';
import { TONI_REEL } from '../theme';

const prng = (seme: number) => {
  let a = seme >>> 0;
  return (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const VERTEX = /* glsl */ `
uniform float uT;
uniform float uColpo;
uniform float uVelocita;
uniform float uScala;
attribute float aSeme;
attribute vec3 aColore;
varying vec3 vColore;
varying float vAlfa;
void main() {
  vec3 p = position;
  p.z = mod(p.z + uT * uVelocita * (0.6 + aSeme), 40.0) - 32.0;
  p.xy += normalize(p.xy + 0.001) * uColpo * (0.6 + aSeme) * 0.5;
  p.x += sin(uT * 0.7 + aSeme * 40.0) * 0.12;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uScala * (0.5 + aSeme) * (1.0 + 0.3 * uColpo) / -mv.z;
  vColore = aColore;
  vAlfa = smoothstep(-32.0, -24.0, p.z) * smoothstep(9.5, 6.0, p.z);
}`;

const FRAGMENT = /* glsl */ `
varying vec3 vColore;
varying float vAlfa;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vColore * a * vAlfa, 1.0);
}`;

export type ParticelleProps = { t: number; colpo: number; quante?: number; seme?: number; velocita?: number; scala?: number };

/** Polvere dorata che viene verso la camera; a ogni taglio si apre appena. */
export const Particelle = ({ t, colpo, quante = 1400, seme = 3, velocita = 2.2, scala = 90 }: ParticelleProps) => {
  const geo = useMemo(() => {
    const r = prng(seme);
    const pos = new Float32Array(quante * 3);
    const semi = new Float32Array(quante);
    const colori = new Float32Array(quante * 3);
    const palette = [new THREE.Color(TONI_REEL.oro), new THREE.Color(TONI_REEL.oroChiaro), new THREE.Color('#ffffff')];
    for (let i = 0; i < quante; i++) {
      pos.set([(r() - 0.5) * 12, (r() - 0.5) * 18, r() * 40 - 32], i * 3);
      semi[i] = r();
      const c = palette[r() < 0.45 ? 0 : r() < 0.6 ? 1 : 2];
      colori.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeme', new THREE.BufferAttribute(semi, 1));
    g.setAttribute('aColore', new THREE.BufferAttribute(colori, 3));
    return g;
  }, [quante, seme]);
  const uniforms = useMemo(() => ({ uT: { value: 0 }, uColpo: { value: 0 }, uVelocita: { value: 1 }, uScala: { value: 1 } }), []);
  uniforms.uT.value = t;
  uniforms.uColpo.value = colpo;
  uniforms.uVelocita.value = velocita;
  uniforms.uScala.value = scala;
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={-5}>
      <shaderMaterial
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/** Punti presi a caso dentro forme piane, in proporzione all'area dei triangoli. */
export const campionaForme = (forme: THREE.Shape[], quanti: number, seme = 7): Float32Array => {
  const r = prng(seme);
  const geo = new THREE.ShapeGeometry(forme, 6);
  const pos = geo.getAttribute('position');
  const indice = geo.getIndex();
  const tri: Array<[THREE.Vector3, THREE.Vector3, THREE.Vector3, number]> = [];
  const n = indice ? indice.count : pos.count;
  const v = (k: number) => new THREE.Vector3().fromBufferAttribute(pos, indice ? indice.getX(k) : k);
  let totale = 0;
  for (let k = 0; k < n; k += 3) {
    const [a, b, c] = [v(k), v(k + 1), v(k + 2)];
    const area = new THREE.Triangle(a, b, c).getArea();
    totale += area;
    tri.push([a, b, c, totale]);
  }
  geo.dispose();
  const out = new Float32Array(quanti * 3);
  for (let i = 0; i < quanti; i++) {
    const x = r() * totale;
    const [a, b, c] = tri.find((tt) => tt[3] >= x) ?? tri[tri.length - 1];
    let u = r();
    let w = r();
    if (u + w > 1) {
      u = 1 - u;
      w = 1 - w;
    }
    const p = a.clone().add(b.clone().sub(a).multiplyScalar(u)).add(c.clone().sub(a).multiplyScalar(w));
    out.set([p.x, p.y, 0], i * 3);
  }
  return out;
};

export type NuvolaProps = {
  /** Posizioni d'arrivo (x, y, z) dei punti. */
  bersagli: Float32Array;
  /** 0 = sparsi, 1 = in forma. */
  raduna: number;
  /** 0 = fermi in forma, >0 = esplodono verso l'esterno. */
  esplodi: number;
  t: number;
  colore?: string;
  dimensione?: number;
};

/** Particelle che si radunano in una forma (il nome) e poi esplodono. */
export const Nuvola = ({ bersagli, raduna, esplodi, t, colore = '#ffffff', dimensione = 0.05 }: NuvolaProps) => {
  const n = bersagli.length / 3;
  const partenze = useMemo(() => {
    const r = prng(11);
    return Float32Array.from({ length: n * 3 }, (_, i) => (i % 3 === 2 ? (r() - 0.5) * 16 : (r() - 0.5) * 14));
  }, [n]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const k = raduna * raduna * (3 - 2 * raduna);
  for (let i = 0; i < n; i++) {
    const tx = bersagli[i * 3];
    const ty = bersagli[i * 3 + 1];
    const tz = bersagli[i * 3 + 2];
    const fase = i * 0.37;
    const dx = tx + Math.sin(fase) * 0.3;
    const dy = ty + Math.cos(fase * 1.3) * 0.3;
    const spinta = esplodi * (1.5 + (i % 7) * 0.4);
    pos.setXYZ(
      i,
      partenze[i * 3] + (tx - partenze[i * 3]) * k + dx * spinta * 0.6 + Math.sin(t * 2 + fase) * 0.02 * (1 - k),
      partenze[i * 3 + 1] + (ty - partenze[i * 3 + 1]) * k + dy * spinta * 0.6,
      partenze[i * 3 + 2] + (tz - partenze[i * 3 + 2]) * k + spinta * 2.5 * Math.cos(fase),
    );
  }
  pos.needsUpdate = true;
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial color={colore} size={dimensione} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
};
