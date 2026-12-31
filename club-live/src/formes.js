// Petites formes rondes partagées par les personnages et le décor.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
const caches = new Map(); const cache = (k, f) => { if (!caches.has(k)) { const o = f(); (o.userData ||= {}).garde = true; caches.set(k, o); } return caches.get(k); };
export const mat = (c, r = 0.55, x = {}) => cache(`m${c}|${r}|${JSON.stringify(x)}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x }));
export const or = () => mat('#e2a63a', 0.28, { metalness: 0.85 });
export const boule = (r = 1, s = 24) => cache(`b${r}|${s}`, () => new THREE.SphereGeometry(r, s, Math.round(s * 0.7)));
export const boite = (w, h, d, r = 0.06, s = 3) => cache(`x${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, s, r));
export const cyl = (a, b, h, s = 24) => cache(`c${a}|${b}|${h}|${s}`, () => new THREE.CylinderGeometry(a, b, h, s));
export const tour = (pts, s = 32) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(28).map(p => p.set(Math.max(0, p.x), p.y)), s);
export function pose(geo, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, ombre = true) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = ombre; o.receiveShadow = true; return o; }
export const groupe = (...l) => { const g = new THREE.Group(); g.add(...l); return g; };
export function toile(w, h, dessine) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const r = (...a) => { dessine(x, w, h, ...a); t.needsUpdate = true; }; r(); return { t, dessine: r }; }

// Un membre (bras ou jambe) : deux segments ronds pliés vers une cible.
const Y = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
function relie(m, a, b, l0) { v1.subVectors(b, a); const l = v1.length() || 0.001; m.position.copy(a).addScaledVector(v1, 0.5); m.quaternion.setFromUnitVectors(Y, v1.divideScalar(l)); m.scale.y = l / l0; }
export class Membre {
  constructor(parent, { l1, l2, r1, r2, r3, m1, m2 = m1 }) {
    this.l1 = l1; this.l2 = l2; const c = (a, b, l) => new THREE.CylinderGeometry(b, a, l, 18);
    this.a = pose(c(r1, r2, l1), m1); this.b = pose(c(r2, r3, l2), m2); this.ep = pose(boule(1, 18), m1, 0, 0, 0, r1); this.co = pose(boule(1, 18), m2, 0, 0, 0, r2 * 1.02); this.po = pose(boule(1, 18), m2, 0, 0, 0, r3);
    parent.add(this.a, this.b, this.ep, this.co, this.po);
  }
  plie(o, but, pole) { // o : épaule ; but : main ; pole : de quel côté va le coude
    v1.subVectors(but, o); let d = v1.length(); const max = (this.l1 + this.l2) * 0.995; if (d > max) { but = v3.copy(o).addScaledVector(v1, max / d).clone(); d = max; }
    d = Math.max(d, Math.abs(this.l1 - this.l2) + 0.01); v1.normalize(); const a = (this.l1 ** 2 - this.l2 ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, this.l1 ** 2 - a * a));
    v2.copy(pole).addScaledVector(v1, -pole.dot(v1)).normalize(); const coude = this.coude ||= new THREE.Vector3(); coude.copy(o).addScaledVector(v1, a).addScaledVector(v2, h);
    relie(this.a, o, coude, this.l1); relie(this.b, coude, but, this.l2); this.ep.position.copy(o); this.co.position.copy(coude); this.po.position.copy(but); return but;
  }
}
export const lisse = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));
export const doux = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const vers = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
