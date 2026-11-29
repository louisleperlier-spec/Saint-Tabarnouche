// ================= USINE DE CADEAUX DU PÈRE NOËL (usine.js) =================
// Propriétaires : Ilyan (Ilyan.ilychained), Mikael.jon et Lyamlp6. Façade vers la ville (-z).
const US = {};
{
  const UX = 62, UZ = 215;
  const U = new THREE.Group(); U.position.set(UX, 0, UZ); U.rotation.y = Math.PI; scene.add(U); US.g = U;
  patch(UX, UZ, 44, 36, 0xe8eef6); patch(UX, UZ - 26, 5, 18, 0x8c6a44); patch(UX - 20, UZ - 34, 44, 4, 0x8c6a44);
  box(26, 10, 14, 0xc8102e, 0, 5, -4, U); box(27, 1.2, 15, 0xf7f9fc, 0, 10.6, -4, U); box(26.2, 0.8, 14.2, 0x1f6b34, 0, 8.6, -4, U);
  for (let i = 0; i < 6; i++) box(2.2, 2.6, 0.1, 0xffd27a, -10 + i * 4, 4.5, 3.06, U);
  box(5, 5.5, 0.1, 0x3a2418, 0, 2.75, 3.07, U);
  plane(18, 3, signTex([{ t: '🎁 USINE DE CADEAUX DU PÈRE NOËL 🎁', size: 62, y: 70, color: '#ffffff' }, { t: 'PROPRIOS : ILYAN · MIKAEL.JON · LYAMLP6', size: 40, y: 135, color: '#ffd23f' }], { w: 1000, h: 170, bg: '#1f6b34', border: '#ffffff' }), 0, 13, 3.2, 0, U);
  for (const x of [-9, 9]) cyl(1, 1.2, 8, 10, 0x8b2e2e, x, 14, -8, U);
  for (const x of [-15, 15]) { for (let k = 0; k < 6; k++) cyl(0.5, 0.5, 1.2, 10, k % 2 ? 0xffffff : 0xd8262b, x, 0.6 + k * 1.2, 6, U); const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.5, 8, 14, Math.PI), mat(0xd8262b)); t.position.set(x + 1, 7.4, 6); U.add(t); }
  [[-11, 9, 0x2e9b48, 2.2], [-8, 11, 0x1d4fa8, 1.6], [10, 10, 0xf2c230, 2], [12.5, 8, 0x8e44ad, 1.4], [-13, 12, 0xd8262b, 1.5]].forEach(([x, z, c, s]) => { box(s, s, s, c, x, s / 2, z, U); box(s + 0.06, s * 0.2, s * 0.25, 0xffffff, x, s / 2, z, U); box(s * 0.25, s * 0.2 + 0.02, s + 0.06, 0xffffff, x, s / 2, z, U); });
  // plaques des 3 proprios
  [['ILYAN', 'Ilyan.ilychained', -6], ['MIKAEL.JON', 'proprio', 0], ['LYAMLP6', 'proprio', 6]].forEach(([n, s2, x]) => { box(0.15, 2, 0.15, 0x5a3b22, x, 1, 13.5, U); plane(4.4, 1.3, signTex([{ t: n, size: 64, y: 58, color: '#1d2b55' }, { t: s2, size: 38, y: 112, color: '#8a5a1a' }], { w: 560, h: 150, bg: '#f7f1df', border: '#d6a531' }), x, 2.2, 13.6, 0, U); });
  // proprios devant l'usine (tuques de Noël)
  US.people = [];
  [[0x2e9b48, 0xd8262b, 'ILYAN', -3], [0xd8262b, 0x2e9b48, 'MIKAEL.JON', 0], [0x1d4fa8, 0xffffff, 'LYAMLP6', 3]].forEach(([sh, hc, n, x], i) => { const c = character({ shirt: sh, pants: 0x2a2f3d, hat: 'tuque', hatColor: hc, pos: [x, 0, 9.5], ry: 0, parent: U }); plane(Math.max(2.2, n.length * 0.36), 0.6, signTex([{ t: n, size: 60, y: 70 }], { w: Math.max(300, n.length * 50), h: 110, bg: '#fff3c4', border: '#c79a3a' }), 0, 3.9, 0, 0, c); US.people.push(c); });
  // tapis roulant
  US.belt = []; box(20, 0.6, 1.6, 0x3a3f4a, 0, 0.6, 5, U); for (let i = 0; i < 8; i++) US.belt.push(box(0.9, 0.9, 0.9, [0xd8262b, 0x2e9b48, 0x1d4fa8, 0xf2c230][i % 4], 0, 1.35, 5, U));
  for (let i = 0; i <= 40; i++) { const k = i / 40; const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 4), new THREE.MeshBasicMaterial({ color: [0xff3b3b, 0x3bff6b, 0xffd23f, 0x3b9bff][i % 4] })); b.position.set(-13 + 26 * k, 10 - Math.sin(k * Math.PI * 6) * 0.3, 3.1); U.add(b); }
}
function usineUpdate(t) {
  if (US.belt) US.belt.forEach((b, i) => { b.position.x = -9 + ((t * 2 + i * 2.5) % 20); });
  if (US.people) US.people.forEach((c, i) => anim(c, t, i === 0 ? 'wave' : 'idle', i));
}
