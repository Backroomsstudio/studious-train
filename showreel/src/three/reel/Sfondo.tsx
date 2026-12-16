import { useMemo } from 'react';
import * as THREE from 'three';
import { COLORI } from '../theme';

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}`;

/** Nebulosa scura che scorre (fbm con domain warping), griglia sottile e vignettatura. */
const FRAGMENT = /* glsl */ `
uniform float uT;
uniform float uColpo;
uniform float uLuce;
uniform float uAspect;
uniform vec3 uA;
uniform vec3 uB;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}
void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.4;
  float t = uT * 0.11;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  float n = fbm(p + 2.2 * q + vec2(0.0, t * 1.6));
  float m = fbm(p * 1.3 - q + t + 7.0);
  vec3 col = vec3(0.012, 0.012, 0.02);
  col += uA * smoothstep(0.48, 1.0, n) * 0.5 * uLuce;
  col += uB * smoothstep(0.52, 1.0, m) * 0.42 * uLuce;
  vec2 g = abs(fract(p * 3.0 + vec2(0.0, t * 2.0)) - 0.5);
  col += smoothstep(0.485, 0.5, max(g.x, g.y)) * (0.025 + 0.06 * uColpo);
  col *= 1.0 + 0.7 * uColpo;
  col *= smoothstep(1.45, 0.15, length((vUv - 0.5) * vec2(1.0, 1.25)));
  gl_FragColor = vec4(col, 1.0);
}`;

export type SfondoProps = { t: number; colpo: number; aspect: number; luce?: number; a?: string; b?: string };

/** Fondo a tutto schermo, indipendente dalla camera. */
export const Sfondo = ({ t, colpo, aspect, luce = 1, a = COLORI.firma, b = COLORI.accento }: SfondoProps) => {
  const uniforms = useMemo(
    () => ({
      uT: { value: 0 },
      uColpo: { value: 0 },
      uLuce: { value: 1 },
      uAspect: { value: 1 },
      uA: { value: new THREE.Color() },
      uB: { value: new THREE.Color() },
    }),
    [],
  );
  uniforms.uT.value = t;
  uniforms.uColpo.value = colpo;
  uniforms.uLuce.value = luce;
  uniforms.uAspect.value = aspect;
  uniforms.uA.value.set(a);
  uniforms.uB.value.set(b);
  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={VERTEX} fragmentShader={FRAGMENT} uniforms={uniforms} depthWrite={false} depthTest={false} />
    </mesh>
  );
};
