// Tous les objets 3D, faits de formes simples coloriées. Chaque modèle = { mat, lum } : la partie normale et la partie qui brille.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const G = {
  boite: new THREE.BoxGeometry(1, 1, 1), boule: new THREE.SphereGeometry(0.5, 14, 10), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
  cone: new THREE.ConeGeometry(0.5, 1, 9), tronc: new THREE.CylinderGeometry(0.28, 0.5, 1, 10), tore: new THREE.TorusGeometry(0.5, 0.09, 8, 20),
  arche: new THREE.TorusGeometry(0.5, 0.13, 8, 16, Math.PI), toit: new THREE.CylinderGeometry(0.58, 0.58, 1, 3), cristal: new THREE.OctahedronGeometry(0.5), dome: new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  roche: new THREE.IcosahedronGeometry(0.5, 0)
};
const lisse = new Set(['boule', 'cyl', 'tore', 'arche', 'dome', 'tronc']);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
// p('boite', '#fff', [x,y,z], [sx,sy,sz], [rx,ry,rz], éclat) ; éclat > 0 = ça brille
export const p = (forme, couleur, pos = [0, 0, 0], ech = 1, rot = [0, 0, 0], eclat = 0) => ({ forme, couleur, pos, ech, rot, eclat });
function geo(o) {
  const b = G[o.forme], g = b.index ? b.toNonIndexed() : b.clone(); if (!lisse.has(o.forme)) g.computeVertexNormals(); g.deleteAttribute('uv');
  const s = Array.isArray(o.ech) ? o.ech : [o.ech, o.ech, o.ech];
  g.applyMatrix4(m4.compose(new THREE.Vector3(...o.pos), q.setFromEuler(e.set(...o.rot)), new THREE.Vector3(...s)));
  c.set(o.couleur); if (o.eclat) c.multiplyScalar(o.eclat);
  const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const unis = l => (l.length ? mergeGeometries(l.map(geo)) : null);
export const fond = pieces => ({ mat: unis(pieces.filter(o => !o.eclat)), lum: unis(pieces.filter(o => o.eclat)) });
export const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 });
export const LUM = new THREE.MeshBasicMaterial({ vertexColors: true });
export function objet(pieces) {
  const g = new THREE.Group(), f = fond(pieces);
  if (f.mat) { const m = new THREE.Mesh(f.mat, MAT); m.castShadow = m.receiveShadow = true; g.add(m); }
  if (f.lum) g.add(new THREE.Mesh(f.lum, LUM));
  return g;
}
const decale = (l, x, y, z, k = 1) => l.map(o => ({ ...o, pos: [o.pos[0] * k + x, o.pos[1] * k + y, o.pos[2] * k + z], ech: (Array.isArray(o.ech) ? o.ech : [o.ech, o.ech, o.ech]).map(v => v * k) }));

// ------------------------------------------------------------------ le train-orignal
const ROUGE = '#d3222f', NOIR = '#23252e', OR = '#f2b430', CREME = '#fff1d2', VERT = '#1c6b4a', BOIS = '#8a5230';
export function locomotive() {
  const panache = []; // le panache de l'orignal, sur le devant de la chaudière
  for (const s of [-1, 1]) {
    panache.push(p('cyl', '#c89a5e', [s * 0.75, 2.75, -1.9], [0.2, 1.1, 0.2], [0, 0, -s * 1.05]), p('boule', '#d8ad72', [s * 1.6, 3.2, -1.9], [1.25, 0.85, 0.2], [0, 0, s * 0.45]));
    for (let i = 0; i < 4; i++) panache.push(p('cone', '#e8c48d', [s * (1.15 + i * 0.32), 3.62 + i * 0.12, -1.9], [0.2, 0.7, 0.2], [0, 0, -s * (0.05 + i * 0.22)]));
  }
  return objet([
    p('boite', NOIR, [0, 0.55, -0.2], [1.5, 0.3, 4.9]), p('cyl', ROUGE, [0, 1.6, -0.9], [1.6, 2.7, 1.6], [Math.PI / 2, 0, 0]), p('cyl', NOIR, [0, 1.6, -2.35], [1.7, 0.45, 1.7], [Math.PI / 2, 0, 0]),
    ...[-1.9, -0.9, 0.1].map(z => p('cyl', OR, [0, 1.6, z], [1.68, 0.12, 1.68], [Math.PI / 2, 0, 0])),
    p('cyl', NOIR, [0, 2.75, -1.55], [0.42, 0.9, 0.42]), p('tronc', NOIR, [0, 3.35, -1.55], [0.95, 0.5, 0.95], [Math.PI, 0, 0]), p('cyl', OR, [0, 3.6, -1.55], [0.98, 0.1, 0.98]),
    p('boule', OR, [0, 2.45, -0.5], [0.7, 0.7, 0.7]),
    // cabine
    p('boite', VERT, [0, 1.35, 1.3], [1.9, 1.3, 1.7]), ...[[-0.88, 0.55], [0.88, 0.55], [-0.88, 2.05], [0.88, 2.05]].map(([x, z]) => p('boite', CREME, [x, 2.45, z], [0.14, 1, 0.14])),
    p('boite', ROUGE, [0, 3.02, 1.3], [2.35, 0.18, 2.15]), p('boite', '#ffffff', [0, 3.17, 1.3], [2.2, 0.16, 2]), p('boite', OR, [0, 2.02, 1.3], [1.98, 0.1, 1.78]),
    // le nez rouge, les yeux et la gratte à neige
    p('boule', '#ff3b30', [0, 1.55, -2.75], 0.62, [0, 0, 0], 2.2), ...[-1, 1].flatMap(s => [p('boule', '#ffffff', [s * 0.42, 2.12, -2.55], 0.42), p('boule', '#15161c', [s * 0.42, 2.12, -2.74], 0.18)]),
    p('boite', OR, [-0.62, 0.55, -2.95], [1.6, 0.95, 0.12], [-0.35, 0.65, 0]), p('boite', OR, [0.62, 0.55, -2.95], [1.6, 0.95, 0.12], [-0.35, -0.65, 0]),
    ...panache
  ]);
}
export const roue = (r = 0.5) => objet([p('cyl', '#2a2c36', [0, 0, 0], [r * 2, 0.16, r * 2], [0, 0, Math.PI / 2]), p('cyl', OR, [0, 0, 0], [r * 1.1, 0.2, r * 1.1], [0, 0, Math.PI / 2]), p('boite', '#d3222f', [0, 0, 0], [0.22, r * 1.8, 0.12]), p('boite', '#d3222f', [0, 0, 0], [0.22, 0.12, r * 1.8])]);
export const charbon = () => objet([   // la boîte à bois, où Mémé se tient
  p('boite', NOIR, [0, 0.5, 0], [1.6, 0.25, 3.3]), p('boite', VERT, [0, 0.75, 0], [1.9, 0.3, 3.3]), ...[-1, 1].map(s => p('boite', VERT, [s * 0.93, 1.25, 0], [0.12, 1, 3.3])), p('boite', VERT, [0, 1.25, 1.6], [1.9, 1, 0.12]), p('boite', VERT, [0, 1.25, -1.6], [1.9, 1, 0.12]),
  ...[-1, 1].map(s => p('boite', OR, [s * 0.93, 1.78, 0], [0.2, 0.1, 3.45])), p('boite', OR, [0, 1.78, 1.62], [2.05, 0.1, 0.18]),
  ...[-0.55, 0, 0.55].flatMap(x => [p('cyl', '#b77a45', [x, 1.12, -0.95], [0.48, 1.1, 0.48], [Math.PI / 2, 0, 0]), p('cyl', '#f0cf9a', [x, 1.12, -0.38], [0.38, 0.04, 0.38], [Math.PI / 2, 0, 0])]), p('cyl', '#a56a3a', [-0.28, 1.5, -0.95], [0.46, 1.1, 0.46], [Math.PI / 2, 0, 0]), p('cyl', '#a56a3a', [0.28, 1.5, -0.95], [0.46, 1.1, 0.46], [Math.PI / 2, 0, 0])
]);
const GENRES = { bois: [BOIS, ROUGE, OR], argent: ['#b9c4d6', '#5c79b8', '#ffffff'], or: ['#f0a81f', '#a3142c', '#fff3b0'] };
export function wagon(genre) {
  const [corps, toit, trait] = GENRES[genre];
  return objet([p('boite', NOIR, [0, 0.5, 0], [1.5, 0.25, 3.3]), p('boite', corps, [0, 1.35, 0], [1.85, 1.45, 3.2]), p('boite', trait, [0, 0.72, 0], [1.95, 0.12, 3.3]), p('boite', trait, [0, 2.05, 0], [1.95, 0.1, 3.3]),
    p('boite', toit, [0, 2.2, 0], [2.15, 0.2, 3.5]), p('boite', '#ffffff', [0, 2.33, 0], [1.95, 0.12, 3.3]),
    ...[-1, 1].flatMap(s => [-0.95, 0, 0.95].map(z => p('boite', '#ffd27a', [s * 0.93, 1.42, z], [0.04, 0.62, 0.6], [0, 0, 0], 1.7)))]);
}
export function plaid() {
  const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d');
  x.fillStyle = '#c8202c'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(20,16,24,.55)'; x.fillRect(0, 0, 32, 64); x.fillRect(0, 0, 64, 32); x.fillStyle = 'rgba(255,240,210,.5)'; x.fillRect(46, 0, 3, 64); x.fillRect(0, 46, 64, 3);
  const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Mémé : chemise à carreaux, chignon, lunettes rondes, tuque et mitaines
export function meme() {
  const g = new THREE.Group(), peau = '#ffc9a3';
  const corps = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18), new THREE.MeshStandardMaterial({ map: plaid(), roughness: 0.8 })); corps.scale.set(1, 1.2, 0.92); corps.position.y = 0.62; corps.castShadow = true;
  const tablier = objet([p('boule', '#fff4dc', [0, 0.52, 0.12], [0.86, 1.05, 0.98]), p('boule', '#d3222f', [0, 0.72, 0.6], [0.16, 0.16, 0.1])]);
  const tete = objet([
    p('boule', peau, [0, 0, 0], [1.12, 1.05, 1.04]), p('boule', '#e9eaf2', [0, 0.12, -0.12], [1.22, 1.08, 1.02]), p('boule', '#e9eaf2', [-0.42, 0.18, 0.2], [0.42, 0.5, 0.42]), p('boule', '#e9eaf2', [0.42, 0.18, 0.2], [0.42, 0.5, 0.42]),
    p('boule', peau, [0, -0.08, 0.1], [1.02, 0.92, 0.98]), p('boule', '#ff9d88', [-0.32, -0.16, 0.48], [0.24, 0.17, 0.1]), p('boule', '#ff9d88', [0.32, -0.16, 0.48], [0.24, 0.17, 0.1]), p('boule', '#ffb48c', [0, -0.08, 0.6], [0.2, 0.18, 0.2]),
    ...[-1, 1].flatMap(s => [p('boule', '#ffffff', [s * 0.22, 0.08, 0.5], [0.3, 0.32, 0.16]), p('boule', '#1b1d29', [s * 0.21, 0.08, 0.57], [0.14, 0.17, 0.08]), p('boule', '#ffffff', [s * 0.21 + 0.03, 0.12, 0.605], 0.05), p('tore', '#f2b430', [s * 0.23, 0.08, 0.6], [0.42, 0.42, 0.42])]), p('boite', '#f2b430', [0, 0.1, 0.62], [0.08, 0.03, 0.03]),
    p('arche', '#a3142c', [0, -0.24, 0.52], [0.34, 0.24, 0.24], [0, 0, Math.PI]),
    // tuque verte à pompon rouge
    p('dome', '#1c6b4a', [0, 0.2, -0.04], [1.24, 1.12, 1.16], [-0.12, 0, 0]), p('cyl', '#fff1d2', [0, 0.26, -0.03], [1.27, 0.22, 1.2], [-0.12, 0, 0]), p('boule', '#d3222f', [0, 0.86, -0.12], 0.36)
  ]); tete.position.y = 1.72;
  const bras = s => { const b = new THREE.Group(), m = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.42, 4, 10), corps.material); m.position.y = -0.28; m.castShadow = true; b.add(m, objet([p('boule', '#1c6b4a', [0, -0.66, 0], 0.36), p('boule', '#1c6b4a', [-s * 0.14, -0.6, 0.1], 0.17)])); b.position.set(s * 0.56, 1.05, 0.05); return b; };
  const g1 = bras(-1), g2 = bras(1); g.add(corps, tablier, tete, g1, g2); return { groupe: g, tete, gauche: g1, droite: g2 };
}
export const bonhomme = () => objet([p('boule', '#ffffff', [0, 0.36, 0], 0.8), p('boule', '#ffffff', [0, 0.92, 0], 0.58), p('boule', '#ffffff', [0, 1.36, 0], 0.46), p('cone', '#ff8a2a', [0, 1.36, 0.32], [0.1, 0.3, 0.1], [Math.PI / 2, 0, 0]), p('boule', '#15161c', [-0.09, 1.45, 0.2], 0.07), p('boule', '#15161c', [0.09, 1.45, 0.2], 0.07), p('tore', '#d3222f', [0, 1.14, 0], [0.5, 0.5, 0.9], [Math.PI / 2, 0, 0]), p('cyl', '#1c6b4a', [0, 1.6, 0], [0.62, 0.05, 0.62]), p('cyl', '#1c6b4a', [0, 1.75, 0], [0.4, 0.3, 0.4])]);
export const lutin = () => objet([p('cone', '#1c6b4a', [0, 0.5, 0], [0.8, 1, 0.8]), p('boule', '#ffc9a3', [0, 1.05, 0], 0.5), p('cone', '#d3222f', [0, 1.5, 0], [0.52, 0.75, 0.52]), p('boule', '#fff', [0, 1.9, 0], 0.17), p('boite', '#8a5230', [0.45, 0.9, 0], [0.08, 0.9, 0.08], [0, 0, -0.5]), p('boite', '#9aa3b5', [0.68, 1.28, 0], [0.45, 0.22, 0.22], [0, 0, -0.5])]);
export const raton = () => { const gris = '#8d93a3', fonce = '#2b2d38'; const queue = [0, 1, 2, 3, 4].map(i => p('boule', i % 2 ? fonce : gris, [0, 0.55 + i * 0.22, -0.75 - i * 0.2], 0.52 - i * 0.03));
  return objet([p('boule', gris, [0, 0.8, 0], [1.3, 1.45, 1.2]), p('boule', '#d9dce5', [0, 0.72, 0.28], [0.9, 1.05, 0.85]), p('boule', gris, [0, 1.75, 0.15], [1.25, 1, 1]), p('boule', fonce, [-0.28, 1.78, 0.52], [0.48, 0.32, 0.26]), p('boule', fonce, [0.28, 1.78, 0.52], [0.48, 0.32, 0.26]), p('boule', '#fff', [0, 1.55, 0.58], [0.42, 0.32, 0.36]), p('boule', '#111', [0, 1.62, 0.78], 0.14), ...[-1, 1].flatMap(s => [p('boule', '#ffffff', [s * 0.26, 1.82, 0.63], 0.13, [0, 0, 0], 1.05), p('boule', gris, [s * 0.45, 2.2, 0.05], [0.36, 0.4, 0.2]), p('boule', fonce, [s * 0.45, 2.2, 0.12], [0.2, 0.24, 0.1]), p('boule', fonce, [s * 0.6, 1.05, 0.4], 0.34)]), ...queue, p('boite', '#c9d1e2', [0, 1.05, 0.62], [2.6, 0.16, 0.2])]); };
// une outarde (pour le gros cadeau) : le corps, et deux ailes à part pour les faire battre
export function outarde() {
  const g = objet([p('boule', '#8b6a4c', [0, 0, 0], [0.62, 0.55, 1.5]), p('boule', '#e9dfcf', [0, -0.08, 0.1], [0.52, 0.45, 1.2]), p('cyl', '#1a1b22', [0, 0.28, -0.85], [0.18, 0.8, 0.18], [-0.95, 0, 0]), p('boule', '#1a1b22', [0, 0.56, -1.22], [0.28, 0.28, 0.4]), p('boule', '#fff', [0, 0.5, -1.18], [0.3, 0.14, 0.2]), p('cone', '#1a1b22', [0, 0.54, -1.5], [0.12, 0.28, 0.12], [-Math.PI / 2, 0, 0])]);
  const ailes = [-1, 1].map(s => { const a = objet([p('boite', '#7a5a3f', [s * 0.7, 0, 0], [1.4, 0.07, 0.72]), p('boite', '#3d2c20', [s * 1.6, 0, 0.1], [0.7, 0.05, 0.5])]); a.position.y = 0.12; g.add(a); return a; });
  return { groupe: g, ailes };
}
export const barriere = () => objet([...[-1, 1].map(s => p('boite', '#fff1d2', [s * 1.1, 0.9, 0], [0.16, 1.8, 0.16])), ...[0, 1, 2, 3, 4, 5].map(i => p('boite', i % 2 ? '#fff1d2' : '#d3222f', [-1.1 + i * 0.44, 1.35, 0.02], [0.44, 0.5, 0.12])), p('boule', '#ff3b30', [-1.1, 2, 0], 0.4, [0, 0, 0], 3), p('boule', '#ff3b30', [1.1, 2, 0], 0.4, [0, 0, 0], 3)]);

// ------------------------------------------------------------------ les décors, monde par monde
const sapin = (vert, neige) => [p('cyl', '#5c3a26', [0, 0.8, 0], [0.6, 1.6, 0.6]), ...[0, 1, 2].flatMap(i => [p('cone', vert, [0, 2.6 + i * 1.7, 0], [4.4 - i * 1.1, 2.8, 4.4 - i * 1.1]), ...(neige ? [p('cone', neige, [0, 3.35 + i * 1.7, 0], [2.6 - i * 0.62, 1.45, 2.6 - i * 0.62])] : [])])];
const maison = (mur, toit) => [p('boite', mur, [0, 2, 0], [5, 4, 4.4]), p('toit', toit, [0, 4.85, 0], [6.2, 5, 3], [-Math.PI / 2, 0, 0]), p('boite', '#6b3f2a', [0, 1.1, 2.23], [1, 2.2, 0.1]), ...[-1.5, 1.5].flatMap(x => [2.23, -2.23].map(z => p('boite', '#ffcf6e', [x, 2.2, z], [1, 1.2, 0.1], [0, 0, 0], 2))), ...[-1, 1].flatMap(s => [-1, 1].map(z => p('boite', '#ffcf6e', [s * 2.53, 2.2, z], [0.1, 1.2, 0.9], [0, 0, 0], 2))), p('boite', '#9c5a44', [1.4, 6.4, -0.8], [0.7, 1.8, 0.7]), p('boite', '#fff', [1.4, 7.35, -0.8], [0.85, 0.2, 0.85])];
const erable = f => [p('tronc', '#6d4227', [0, 2, 0], [1.1, 4, 1.1]), p('boule', f, [0, 5.6, 0], [5, 4.2, 5]), p('boule', f, [1.6, 4.7, 0.6], 3), p('boule', f, [-1.6, 4.9, -0.5], 3.2), p('boule', '#ffd36b', [0.3, 6.7, 0.6], [2.6, 1.9, 2.6]), p('cyl', '#b9c4d6', [0.55, 1.6, 0.45], [0.6, 0.7, 0.6])];
const frites = [p('tronc', '#d3222f', [0, 1.8, 0], [4.2, 3.6, 4.2], [Math.PI, 0, 0]), p('cyl', '#fff1d2', [0, 2, 0], [3.5, 0.7, 3.5]), ...[...Array(13)].map((_, i) => p('boite', i % 3 ? '#ffcb3d' : '#f0a92c', [Math.cos(i * 2.4) * (0.35 + i * 0.1), 4.3 + (i * 7 % 5) * 0.32, Math.sin(i * 2.4) * (0.35 + i * 0.1)], [0.52, 4, 0.52], [Math.sin(i * 2.4) * 0.22, 0, -Math.cos(i * 2.4) * 0.22]))];
const fromage = [p('boule', '#fff6d6', [0, 0.7, 0], [3, 1.9, 2.4]), p('boule', '#ffeebb', [1.7, 0.5, 0.6], [1.7, 1.3, 1.6]), p('boule', '#fff9e6', [-1.4, 0.4, 1], [1.5, 1.1, 1.4])];
const fourchette = [p('boite', '#dfe6f2', [0, 5, 0], [0.7, 10, 0.3]), p('boite', '#dfe6f2', [0, 10.4, 0], [2.8, 1, 0.3]), ...[-1.2, -0.4, 0.4, 1.2].map(x => p('boite', '#dfe6f2', [x, 12, 0], [0.32, 2.8, 0.3]))];
const volcan = [p('tronc', '#3a2630', [0, 7, 0], [22, 14, 22]), p('cyl', '#ff5a1f', [0, 14, 0], [5.6, 0.3, 5.6], [0, 0, 0], 1.5), ...[0, 1.3, 2.7, 4.1, 5.3].map(a => p('boite', '#ff6a1f', [Math.cos(a) * 6.1, 8.6, Math.sin(a) * 6.1], [0.9, 11.5, 0.9], [Math.sin(a) * -0.36, 0, Math.cos(a) * 0.36], 1.4)), p('boule', '#ffb347', [0, 15.2, 0], 2.4, [0, 0, 0], 1.5)];
const roche = (a, b) => [p('roche', a, [0, 1.2, 0], [4, 3.4, 3.6]), p('roche', b, [2, 0.7, 0.8], [2.4, 2, 2.2]), p('roche', b, [-1.8, 0.5, 1], [1.8, 1.4, 1.8])];
const cristaux = [p('cristal', '#4fd8ff', [0, 2.6, 0], [1.8, 6.4, 1.8], [0, 0, 0.1], 1.1), p('cristal', '#a88bff', [1.5, 1.7, 0.4], [1.3, 4.4, 1.3], [0, 0, -0.35], 1.2), p('cristal', '#6fffc6', [-1.4, 1.5, 0.3], [1.2, 3.8, 1.2], [0, 0, 0.4], 1.1), ...roche('#6d83c9', '#8fa6e6')];
const ile = [p('cone', '#4a5aa8', [0, -3, 0], [9, 8, 9], [Math.PI, 0, 0]), p('cyl', '#dbe7ff', [0, 1.1, 0], [9.2, 0.7, 9.2]), ...decale(sapin('#2f7f8f', '#e6f3ff'), 0, 1.3, 0, 0.75), ...decale(cristaux.slice(0, 3), 2.6, 1, 1.4, 0.4)];
const dome = [p('cyl', '#dfe3ee', [0, 0.5, 0], [8.4, 1, 8.4]), p('dome', '#8fe3ff', [0, 1, 0], [7.6, 7, 7.6]), p('tore', '#ffffff', [0, 1.05, 0], [7.8, 7.8, 5], [Math.PI / 2, 0, 0]), p('boite', '#ffb14a', [0, 1.4, 3.9], [1.6, 2.2, 1.2]), p('boule', '#fff2c0', [0, 5, 0], 1.2, [0, 0, 0], 2.4)];
const fusee = [p('cyl', '#f4f1ea', [0, 5, 0], [2.6, 7, 2.6]), p('cone', '#d3222f', [0, 9.7, 0], [2.7, 2.6, 2.7]), ...[0, 2.1, 4.2].map(a => p('boite', '#d3222f', [Math.cos(a) * 1.6, 1.9, Math.sin(a) * 1.6], [1.7, 2.6, 0.25], [0, -a, 0])), p('boule', '#7fe0ff', [0, 6.4, 1.15], [1.1, 1.1, 0.5], [0, 0, 0], 1.5)];
const corail = f => [0, 1, 2, 3, 4].flatMap(i => { const a = i * 1.26, r = 0.7 + (i % 2) * 0.5; return [p('cyl', f, [Math.cos(a) * r, 1.5 + (i % 3) * 0.5, Math.sin(a) * r], [0.55, 3 + (i % 3), 0.55], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]), p('boule', f, [Math.cos(a) * (r + 0.7), 3.1 + (i % 3) * 0.95, Math.sin(a) * (r + 0.7)], 0.95)]; });
const poisson = [p('boule', '#ff9a3c', [0, 0, 0], [1.1, 2, 3.2]), p('boule', '#fff', [0, 0, -0.4], [1.14, 1.9, 0.5]), p('cone', '#ff9a3c', [0, 0, 1.9], [0.3, 1.8, 1.8], [-Math.PI / 2, 0, 0]), ...[-1, 1].map(s => p('boule', '#15161c', [s * 0.45, 0.25, -1.1], 0.32))];
const macaroni = [p('arche', '#ffb21f', [0, 0, 0], [8, 9, 8]), p('arche', '#ffc84a', [3.4, 0, 2.2], [4.4, 5, 5], [0, 0.8, 0])];
const tour = [p('cyl', '#ffc12e', [0, 5, 0], [4.6, 10, 4.6]), p('cyl', '#ff9d1c', [0, 10.2, 0], [5.4, 1.1, 5.4]), ...[0, 1, 2, 3, 4, 5].map(i => p('boite', '#ffd766', [Math.cos(i * 1.047) * 2.3, 11.2, Math.sin(i * 1.047) * 2.3], 1.1)), p('cone', '#c2318f', [0, 13.6, 0], [4.4, 5, 4.4]), ...[0, 1.6, 3.1, 4.7].map(a => p('boule', '#fff0a0', [Math.cos(a) * 2.2, 6, Math.sin(a) * 2.2], [0.9, 1.7, 0.9], [0, 0, 0], 2))];
// `pres` / `loin` : distance de la voie ; `vol` : flotte dans les airs à cette hauteur
export const DECORS = {
  village: [{ f: maison('#e9574a', '#f7fbff'), pres: 17, loin: 46, n: 3 }, { f: maison('#3f8fd0', '#f7fbff'), pres: 17, loin: 46, n: 2 }, { f: maison('#f3c14b', '#f7fbff'), pres: 17, loin: 46, n: 2 }, { f: sapin('#1f7a55', '#ffffff'), pres: 11, loin: 70, n: 7 }],
  sucre: [{ f: erable('#f2662b'), pres: 13, loin: 70, n: 5 }, { f: erable('#d9382c'), pres: 13, loin: 70, n: 4 }, { f: maison('#a4683d', '#8d3b2a'), pres: 20, loin: 44, n: 1 }, { f: sapin('#3d7a3f'), pres: 14, loin: 70, n: 2 }],
  poutine: [{ f: frites, pres: 14, loin: 60, n: 5, k: 1.3 }, { f: fromage, pres: 10, loin: 60, n: 6, k: 1.5 }, { f: fourchette, pres: 20, loin: 50, n: 1, k: 1.3 }],
  volcan: [{ f: volcan, pres: 38, loin: 70, n: 1.5, k: 0.9 }, { f: roche('#4a3440', '#2f222b'), pres: 11, loin: 60, n: 7, k: 1.2 }, { f: [p('cyl', '#ff5a1f', [0, 0.15, 0], [9, 0.3, 7], [0, 0, 0], 1.3), ...decale(roche('#3a2630', '#2f222b'), 4.6, 0, 0, 0.7)], pres: 10, loin: 50, n: 4 }],
  aurore: [{ f: cristaux, pres: 11, loin: 60, n: 5, k: 1.25 }, { f: ile, pres: 20, loin: 60, n: 2.4, vol: 13 }, { f: sapin('#2f6f9f', '#e6f3ff'), pres: 13, loin: 70, n: 4 }],
  mars: [{ f: dome, pres: 18, loin: 50, n: 2 }, { f: fusee, pres: 16, loin: 50, n: 1.2, k: 1.4 }, { f: roche('#d9683d', '#a83f24'), pres: 11, loin: 65, n: 7, k: 1.5 }],
  mer: [{ f: corail('#ff5f8f'), pres: 10, loin: 55, n: 5, k: 1.4 }, { f: corail('#ffb23e'), pres: 10, loin: 55, n: 4, k: 1.2 }, { f: dome, pres: 20, loin: 50, n: 1.3 }, { f: poisson, pres: 9, loin: 40, n: 3, vol: 15, nage: true }],
  macaroni: [{ f: macaroni, pres: 14, loin: 55, n: 5, k: 1.3 }, { f: tour, pres: 18, loin: 55, n: 3, k: 1.1 }, { f: fromage, pres: 11, loin: 60, n: 3 }]
};
export const PALETTES = {
  village: { haut: '#1b2f74', bas: '#ffab87', brume: '#f0a994', sol: '#f3f7ff', sol2: '#a9bfe8', bois: '#7b3f27', soleil: '#ffe0b8', force: 2.6, ambiant: '#8fa4e8', meteo: '#ffffff', etoiles: 0.5, boreale: 0 },
  sucre: { haut: '#d8482f', bas: '#ffe39a', brume: '#ffc27a', sol: '#ffe9c4', sol2: '#e08a3f', bois: '#6d3a20', soleil: '#fff0c4', force: 2.8, ambiant: '#ffb58a', meteo: '#ff7a2f', etoiles: 0, boreale: 0 },
  poutine: { haut: '#127a86', bas: '#fff0a8', brume: '#e8d79a', sol: '#9a5722', sol2: '#6b3413', bois: '#8f4a22', soleil: '#fff3cc', force: 2.9, ambiant: '#a7d9cc', meteo: '#fff2c4', etoiles: 0, boreale: 0 },
  volcan: { haut: '#1c0712', bas: '#ff6a2c', brume: '#b8472c', sol: '#8a5a62', sol2: '#4d2f3d', bois: '#8a4634', soleil: '#ffc79a', force: 2.8, ambiant: '#d07a86', meteo: '#ff8a3a', etoiles: 0.3, boreale: 0 },
  aurore: { haut: '#050a30', bas: '#2f7fd6', brume: '#27539f', sol: '#c8dcff', sol2: '#5b7fd0', bois: '#4c3a6b', soleil: '#bfe0ff', force: 1.8, ambiant: '#6a86ff', meteo: '#d9f3ff', etoiles: 1, boreale: 1 },
  mars: { haut: '#4a1626', bas: '#ffb27c', brume: '#e07a4c', sol: '#d8623a', sol2: '#92341f', bois: '#5e3b46', soleil: '#ffe0c0', force: 2.6, ambiant: '#d97a6a', meteo: '#ffc59a', etoiles: 0.8, boreale: 0 },
  mer: { haut: '#02354f', bas: '#2fd0c4', brume: '#148a96', sol: '#f0dca0', sol2: '#3f9a98', bois: '#7a4a3a', soleil: '#c8fff4', force: 2.1, ambiant: '#4fb8d0', meteo: '#d8fffb', etoiles: 0, boreale: 0.25, monte: true },
  macaroni: { haut: '#5a2aa8', bas: '#ffd76a', brume: '#f7b86a', sol: '#ffd45e', sol2: '#e8912c', bois: '#8a3f6a', soleil: '#fff2c0', force: 2.6, ambiant: '#d59aff', meteo: '#ffe48a', etoiles: 0.4, boreale: 0 }
};
