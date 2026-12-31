// Un coureur par équipe : un seul maillage peint pour le corps, des bras et des jambes qui pivotent, une cape aux couleurs de l'équipe.
import { THREE, boule, boite, cyl, toile, vers } from './formes.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export function graine(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
// Un morceau peint d'une couleur, prêt à fusionner (toujours non indexé, toujours une copie).
export function morceau(geo, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv'); g.applyMatrix4(M4.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
  const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.morphAttributes = {}; return g;
}
export const fond = l => { const g = mergeGeometries(l); g.computeBoundingSphere(); return g; };
export const PEINT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
const PEAU = ['#f6cba6', '#eab58a', '#cf9264', '#a56a42', '#6f4429', '#fadcc4'], CHEV = ['#2a1a14', '#6b3d1f', '#c9812f', '#e6c069', '#a33a1f', '#3b3b46'];
const b8 = () => boule(1, 14);

// ---- les dessins des capes
const etoile = (x, cx, cy, r, c, n = 5) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r * 0.4 : r; x.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } x.fill(); };
const rond = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
export function dessineEquipe(x, w, h, e, nom = false) {
  const R = (c, a, b, l, m) => { x.fillStyle = c; x.fillRect(a * w, b * h, l * w, m * h); };
  if (e.drapeau) {
    const d = e.drapeau, c = d.c;
    if (d.t === 'v') { c.forEach((k, i) => R(k, i / c.length, 0, 1 / c.length + 0.01, 1)); if (d.e) etoile(x, w / 2, h * 0.5, w * 0.13, d.e); }
    if (d.t === 'h') c.forEach((k, i) => R(k, 0, i / c.length, 1, 1 / c.length + 0.01));
    if (d.t === 'qc') { R(c[0], 0, 0, 1, 1); R(c[1], 0.42, 0, 0.16, 1); R(c[1], 0, 0.42, 1, 0.16); x.fillStyle = c[1]; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${w * 0.3}px "Bowlby One", serif`; for (const [a, b] of [[0.21, 0.21], [0.79, 0.21], [0.21, 0.79], [0.79, 0.79]]) lys(x, a * w, b * h, Math.min(w, h) * 0.13, c[1]); }
    if (d.t === 'ca') { R(c[1], 0, 0, 1, 1); R(c[0], 0, 0, 0.24, 1); R(c[0], 0.76, 0, 0.24, 1); erable(x, w / 2, h / 2, Math.min(w, h) * 0.27, c[0]); }
    if (d.t === 'ch') { R(c[0], 0, 0, 1, 1); const s = Math.min(w, h); x.fillStyle = c[1]; x.fillRect(w / 2 - s * 0.09, h / 2 - s * 0.28, s * 0.18, s * 0.56); x.fillRect(w / 2 - s * 0.28, h / 2 - s * 0.09, s * 0.56, s * 0.18); }
    if (d.t === 'ht') { R(c[0], 0, 0, 1, 0.5); R(c[1], 0, 0.5, 1, 0.5); R('#ffffff', 0.32, 0.34, 0.36, 0.32); rond(x, w / 2, h * 0.52, Math.min(w, h) * 0.09, '#2f7d3a'); R('#7a4a22', 0.485, 0.5, 0.03, 0.12); }
    if (d.t === 'dz') { R(c[0], 0, 0, 0.5, 1); R(c[1], 0.5, 0, 0.5, 1); const s = Math.min(w, h); lune(x, w * 0.5, h * 0.5, s * 0.24, '#d8262f', () => { x.fillStyle = x.createLinearGradient(0, 0, w, 0); const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0.5, c[0]); g.addColorStop(0.5, c[1]); return g; }); etoile(x, w * 0.54, h * 0.5, s * 0.11, '#d8262f'); }
    if (d.t === 'ma') { R(c[0], 0, 0, 1, 1); const r = Math.min(w, h) * 0.27; x.strokeStyle = c[1]; x.lineWidth = r * 0.2; x.beginPath(); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI * 0.8; x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } x.stroke(); }
    if (d.t === 'tn') { R(c[0], 0, 0, 1, 1); const s = Math.min(w, h); rond(x, w / 2, h / 2, s * 0.3, c[1]); lune(x, w / 2, h / 2, s * 0.22, c[0], () => c[1]); etoile(x, w * 0.53, h / 2, s * 0.1, c[0]); }
    if (d.t === 'cd') { R(c[0], 0, 0, 1, 1); x.lineCap = 'butt'; for (const [k, l] of [['#ffd83a', 0.3], [c[1], 0.2]]) { x.strokeStyle = k; x.lineWidth = Math.min(w, h) * l; x.beginPath(); x.moveTo(-w * 0.1, h * 1.08); x.lineTo(w * 1.1, -h * 0.08); x.stroke(); } etoile(x, w * 0.22, h * 0.2, Math.min(w, h) * 0.15, '#ffd83a'); }
    if (d.t === 'bj') { R(c[1], 0, 0, 1, 0.5); R(c[2], 0, 0.5, 1, 0.5); R(c[0], 0, 0, 0.4, 1); }
    if (d.t === 'pt') { R(c[1], 0, 0, 1, 1); R(c[0], 0, 0, 0.4, 1); const s = Math.min(w, h); rond(x, w * 0.4, h / 2, s * 0.2, '#ffd83a'); x.fillStyle = '#fff'; x.fillRect(w * 0.4 - s * 0.09, h / 2 - s * 0.1, s * 0.18, s * 0.2); x.fillStyle = '#dc2a2a'; x.fillRect(w * 0.4 - s * 0.05, h / 2 - s * 0.06, s * 0.1, s * 0.12); }
    if (d.t === 'es') { R(c[0], 0, 0, 1, 1); R(c[1], 0, 0.25, 1, 0.5); const s = Math.min(w, h); x.fillStyle = c[0]; x.fillRect(w * 0.3 - s * 0.08, h / 2 - s * 0.1, s * 0.16, s * 0.2); }
  } else {
    const [a, b] = e.c; R(a, 0, 0, 1, 1); x.save(); x.globalAlpha = 0.95; rond(x, w / 2, h * (nom ? 0.42 : 0.5), Math.min(w, h) * 0.39, b); x.restore();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${Math.min(w, h) * 0.52}px "Apple Color Emoji", "Noto Color Emoji", sans-serif`; x.fillStyle = '#000'; x.fillText(e.dessin, w / 2, h * (nom ? 0.44 : 0.53));
  }
}
function lune(x, cx, cy, r, c, f) { rond(x, cx, cy, r, c); rond(x, cx + r * 0.28, cy, r * 0.8, f()); }
function lys(x, cx, cy, s, c) { x.fillStyle = c; x.save(); x.translate(cx, cy); x.scale(s, s); x.beginPath(); x.moveTo(0, -1.1); x.quadraticCurveTo(0.55, -0.4, 0.13, 0.25); x.lineTo(-0.13, 0.25); x.quadraticCurveTo(-0.55, -0.4, 0, -1.1); x.fill(); for (const k of [-1, 1]) { x.beginPath(); x.moveTo(0.16 * k, 0.25); x.bezierCurveTo(0.25 * k, -0.5, 1.05 * k, -0.75, 1.0 * k, 0.02); x.bezierCurveTo(0.95 * k, 0.2, 0.72 * k, 0.16, 0.74 * k, -0.04); x.bezierCurveTo(0.62 * k, -0.2, 0.45 * k, 0, 0.42 * k, 0.25); x.fill(); x.beginPath(); x.moveTo(0.08 * k, 0.42); x.quadraticCurveTo(0.2 * k, 0.75, 0.55 * k, 0.8); x.quadraticCurveTo(0.25 * k, 1, 0, 0.95); x.lineTo(0, 0.42); x.fill(); } x.fillRect(-0.5, 0.26, 1, 0.16); x.restore(); }
function erable(x, cx, cy, s, c) { const P = [[0, -1], [0.18, -0.62], [0.42, -0.74], [0.32, -0.24], [0.62, -0.5], [0.68, -0.32], [0.98, -0.36], [0.86, -0.06], [1, 0.06], [0.5, 0.44], [0.56, 0.64], [0.06, 0.56], [0.06, 1]]; x.fillStyle = c; x.beginPath(); for (const [a, b] of P) x.lineTo(cx + a * s, cy + b * s); for (const [a, b] of [...P].reverse()) x.lineTo(cx - a * s, cy + b * s); x.fill(); }
export const image = (e, w = 96, h = 64) => { const c = document.createElement('canvas'); c.width = w; c.height = h; dessineEquipe(c.getContext('2d'), w, h, e); return c.toDataURL('image/png'); };

let ombre, aura; const degrade = (a, b) => toile(64, 64, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, w); }).t;
const NX = 5, NY = 7;
export class Coureur {
  constructor(e) {
    const d = e.def, r = graine('c-' + d.id), un = l => l[Math.floor(r() * l.length)], peau = un(PEAU), chev = un(CHEV), [A, B] = [d.drapeau ? (d.c.find(c => c !== '#ffffff') || d.c[0]) : d.c[0], d.c[1]], clair = B, bas = un(['#2b3350', '#3a2f55', '#30463f', '#27293a']), botte = un(['#f4efe4', '#ffcf4d', '#ff6a4d', '#7fe0ff']);
    this.g = new THREE.Group(); const c = this.corps = new THREE.Group(); this.g.add(c); this.phase = r() * 6; this.t = r() * 9; this.vit = 1; this.joie = 0; this.eclat = 0; this.pas_ = 9.5 + r() * 1.6;
    const L = [morceau(boite(0.66, 0.72, 0.42, 0.16), A, 0, 1.12, 0), morceau(boite(0.6, 0.24, 0.4, 0.1), bas, 0, 0.82, 0), morceau(cyl(0.12, 0.14, 0.14, 12), peau, 0, 1.5, 0), morceau(boite(0.67, 0.13, 0.44, 0.05), clair, 0, 1.18, 0)], nCorps = L.length; L.push(morceau(boite(0.7, 0.64, 0.62, 0.24, 4), peau, 0, 1.86, 0.02));
    for (const s of [-1, 1]) L.push(morceau(b8(), '#ffffff', 0.15 * s, 1.9, 0.31, 0.1, 0.12, 0.05), morceau(b8(), '#1a120e', 0.14 * s, 1.89, 0.35, 0.052, 0.07, 0.03), morceau(b8(), peau, 0.36 * s, 1.85, 0, 0.07, 0.1, 0.08), morceau(boite(0.16, 0.045, 0.05, 0.02), chev, 0.15 * s, 2.06, 0.33, 1, 1, 1, 0, 0, 0.18 * s));
    L.push(morceau(b8(), '#7a2420', 0, 1.68, 0.32, 0.15, 0.075, 0.04), morceau(boite(0.2, 0.05, 0.05, 0.015), '#ffffff', 0, 1.725, 0.34), morceau(b8(), peau, 0, 1.8, 0.35, 0.06, 0.05, 0.05));
    const k = r();
    if (k < 0.55) { L.push(morceau(boule(1, 18), A, 0, 2.06, 0, 0.385, 0.34, 0.36), morceau(new THREE.TorusGeometry(0.355, 0.075, 8, 20), clair, 0, 2.05, 0, 1, 0.94, 1, Math.PI / 2), morceau(b8(), clair, 0, 2.44, 0, 0.14)); if (r() < 0.6) L.push(morceau(boite(0.62, 0.42, 0.24, 0.1), chev, 0, 1.78, -0.22)); }
    else if (k < 0.8) { for (let i = 0; i < 20; i++) { const a = i * 2.4, y = 2.0 + (i / 20) * 0.32, q = Math.sqrt(Math.max(0.03, 1 - ((y - 1.98) / 0.4) ** 2)) * 0.31; L.push(morceau(b8(), chev, Math.cos(a) * q, y, Math.sin(a) * q - 0.05, 0.14)); } L.push(morceau(boite(0.66, 0.4, 0.24, 0.1), chev, 0, 1.88, -0.22), morceau(new THREE.TorusGeometry(0.36, 0.045, 8, 20), A, 0, 2.03, 0.01, 1, 0.94, 1, Math.PI / 2)); }
    else { L.push(morceau(boite(0.74, 0.3, 0.66, 0.13), chev, 0, 2.14, -0.02), morceau(boite(0.7, 0.42, 0.2, 0.09), chev, 0, 1.9, -0.24), morceau(boule(1, 12), chev, 0, 2.2, -0.36, 0.2)); }
    for (const o of L.slice(nCorps)) { o.translate(0, -1.5, 0); o.scale(0.8, 0.8, 0.8); o.translate(0, 1.5, 0); }
    this.m = new THREE.Mesh(fond(L), PEINT); c.add(this.m);
    const bras = fond([morceau(cyl(0.105, 0.1, 0.36, 12), A, 0, -0.17, 0), morceau(b8(), A, 0, 0, 0, 0.115), morceau(b8(), A, 0, -0.35, 0, 0.1), morceau(cyl(0.085, 0.1, 0.32, 12), A, 0, -0.35, 0.16, 1, 1, 1, Math.PI / 2), morceau(b8(), clair, 0, -0.35, 0.36, 0.115)]);
    const cuisse = fond([morceau(cyl(0.15, 0.13, 0.36, 12), bas, 0, -0.17, 0), morceau(b8(), bas, 0, -0.35, 0, 0.13)]), tibia = fond([morceau(cyl(0.125, 0.1, 0.34, 12), bas, 0, -0.17, 0), morceau(boite(0.24, 0.18, 0.4, 0.08), botte, 0, -0.37, 0.07), morceau(cyl(0.135, 0.135, 0.12, 12), botte, 0, -0.24, 0)]);
    this.bras = [-1, 1].map(s => { const m = new THREE.Mesh(bras, PEINT); m.position.set(0.4 * s, 1.4, 0); m.rotation.z = 0.12 * s; c.add(m); return m; });
    this.jambes = [-1, 1].map(s => { const a = new THREE.Mesh(cuisse, PEINT), b = new THREE.Mesh(tibia, PEINT); a.position.set(0.17 * s, 0.8, 0); b.position.y = -0.35; a.add(b); c.add(a); return [a, b]; });
    const cap = new THREE.PlaneGeometry(1, 1, NX, NY), tx = toile(256, 300, (x, w, h) => { dessineEquipe(x, w, h, d, !d.drapeau); if (!d.drapeau) { x.fillStyle = '#ffffff'; let f = 46; do { x.font = `400 ${f}px "Bowlby One", sans-serif`; f -= 2; } while (x.measureText(d.nom).width > w - 18 && f > 14); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#1c1426'; x.strokeText(d.nom, w / 2, h * 0.86); x.fillText(d.nom, w / 2, h * 0.86); } });
    this.cape = new THREE.Mesh(cap, new THREE.MeshStandardMaterial({ map: tx.t, side: THREE.DoubleSide, roughness: 0.75, emissive: '#ffffff', emissiveMap: tx.t, emissiveIntensity: 0.22 })); this.cape.frustumCulled = false; c.add(this.cape); c.add(new THREE.Mesh(fond([morceau(new THREE.TorusGeometry(0.27, 0.07, 8, 20), clair, 0, 1.46, -0.02, 1, 0.8, 1, Math.PI / 2)]), PEINT));
    ombre ||= degrade('#050a24cc', '#050a2400'); aura ||= degrade('#ffffffcc', '#ffffff00');
    const o = this.ombre = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.y = 0.02; this.g.add(o);
    const h = this.aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: aura, color: A, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); h.scale.set(3.6, 4, 1); h.position.y = 1.2; this.g.add(h);
    this.g.rotation.y = Math.PI; this.pas(0.01);
  }
  // vit : 1 = course normale, 0 = arrêté ; joie : bras en l'air ; eclat : lumière autour (cadeau, turbo)
  pas(dt) {
    this.t += dt; const v = this.vit, s = Math.sin, c = this.corps; this.phase += dt * this.pas_ * (0.35 + 0.65 * Math.min(1.6, v)) * (v > 0.05 ? 1 : 0); const p = this.phase, amp = Math.min(1, v), J = this.joie;
    c.position.y = Math.abs(s(p)) * 0.13 * amp + (J ? Math.abs(s(this.t * 7)) * 0.32 * J : 0); c.rotation.x = 0.16 * amp; c.rotation.y = s(p) * 0.09 * amp; c.rotation.z = s(this.t * 7) * 0.06 * J;
    this.jambes.forEach(([a, b], i) => { const q = p + (i ? Math.PI : 0); a.rotation.x = -s(q) * 0.95 * amp - 0.12 * amp; b.rotation.x = (0.35 + 0.95 * Math.max(0, Math.cos(q))) * amp; });
    this.bras.forEach((m, i) => { const q = p + (i ? 0 : Math.PI), k = i ? 1 : -1; m.rotation.x = vers(m.rotation.x, J ? -1.85 + s(this.t * 14 + i) * 0.35 : -s(q) * 0.95 * amp + 0.1, J ? 14 : 40, dt); m.rotation.z = k * (J ? 0.55 : 0.14); });
    const a = this.cape.geometry.attributes.position, vol = 0.25 + 0.75 * Math.min(1.3, v); let n = 0;
    for (let j = 0; j <= NY; j++) { const w = j / NY, an = 0.25 + vol * 0.62 * w; for (let i = 0; i <= NX; i++) { const u = i / NX - 0.5, o = s(p * 1.1 - w * 4 + u * 1.6) * 0.07 * w * vol; a.setXYZ(n++, -u * (0.72 + 0.5 * w), 1.5 - w * 1.12 * Math.cos(an * 0.75), -0.26 - w * 1.05 * s(an * 0.75) - o - (0.25 - u * u) * 0.12); } } a.needsUpdate = true; if (this.t % 0.12 < dt) this.cape.geometry.computeVertexNormals();
    this.eclat = vers(this.eclat, this.cibleEclat || 0, 4, dt); this.aura.material.opacity = this.eclat * (0.6 + s(this.t * 12) * 0.12); this.aura.visible = this.eclat > 0.03;
  }
  jette() { this.g.removeFromParent(); this.g.traverse(o => { if (o.geometry && !o.geometry.userData.garde) o.geometry.dispose(); }); this.cape.material.map.dispose(); }
}
