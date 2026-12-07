// ================= SAINT-TABARNOUCHE EN MODE NOËL (noel.js) =================
// Collé APRÈS argile.js et AVANT explore.js (il utilise clayBoxGeo, clayLumpy, clayGlass, clayTrees, CLAY).
//  1. Toute la ville est décorée : guirlandes de lumières sur le toit de chaque bâtiment, glaçons,
//     couronnes sur les façades, lumières dans les sapins, chemins de terre devenus de la neige tapée.
//  2. Le Vieux-Saint-T de Noël, à l'ouest (x ≈ -100 à -190) : l'avenue du Père-Noël et la rue des Lutins,
//     des plex québécois en brique avec escaliers extérieurs en fer, balcons, corniches, couronnes,
//     lampadaires, lumières par-dessus la rue, bancs de neige, chars enneigés, abris Tempo,
//     et la Place du Marché de Noël (grand sapin, chalets, Père Noël et son traîneau, chorale).
//  3. noelUpdate(t) dans la boucle : lumières qui scintillent et qui brillent la nuit, persos animés.
// Pour explore.js : NOEL.places (lieux), NOEL.short (noms courts), NOEL.coll (murs), NOEL.roads (carte).
const NOEL = { places: [], short: {}, coll: [], roads: [], chars: [] };
CLAY.t0 = 0.56; // on arrive à l'heure dorée : les lumières s'allument presque tout de suite
{
  const LOW = CLAY.low;
  const AX = -142, AZ = 4; // coin de l'avenue du Père-Noël et de la rue des Lutins
  const AV = { x0: -188, x1: -98 }, RL = { z0: -60, z1: 72 };
  const ROAD = 3.5, WALK = 3.5; // demi-largeur de la rue, largeur du trottoir
  const PZ = 13; // demi-largeur de la place du marché
  const rect = (x0, x1, z0, z1, pad = 0) => [x0 - pad, x1 + pad, z0 - pad, z1 + pad];
  const DISTRICT = [rect(AV.x0, AV.x1, AZ - 16, AZ + 16), rect(AX - 16, AX + 16, RL.z0, RL.z1), rect(-100, -28, AZ - 4, AZ + 4)];
  const inRects = (x, z, pad = 3) => DISTRICT.some(([a, b, c, d]) => x > a - pad && x < b + pad && z > c - pad && z < d + pad);

  // ---------- outils : tout est fusionné par couleur (peu d'appels de dessin, même sur cellulaire) ----------
  const MG = new Map();
  const F = new THREE.Matrix4(), _M = new THREE.Matrix4(), _P = new THREE.Vector3(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _S = new THREE.Vector3(), _N = new THREE.Matrix3(), _v = new THREE.Vector3();
  function setFrame(x, z, ry = 0, y = 0) { F.compose(_P.set(x, y, z), _Q.setFromEuler(_E.set(0, ry, 0)), _S.set(1, 1, 1)); }
  function noelMat(m) {
    if (typeof m !== 'number') return m;
    const k = mat(m); if (!LOW && !k.transparent && !k.bumpMap) { k.bumpMap = clayBump; k.bumpScale = 0.9; k.needsUpdate = true; } return k;
  }
  function put(geo, m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, world = false) {
    _M.compose(_P.set(x, y, z), _Q.setFromEuler(_E.set(rx, ry, rz)), _S.set(sx, sy, sz));
    if (!world) _M.premultiply(F);
    const mm = noelMat(m); let e = MG.get(mm); if (!e) { e = []; MG.set(mm, e); }
    e.push([geo, _M.clone()]);
  }
  let vari = 0;
  const B = (w, h, d, m, x, y, z, ry = 0, rx = 0) => put(clayBoxGeo(w, h, d, (vari++) % 3), m, x, y, z, rx, ry, 0);
  const geoC = new Map();
  const cg = (k, f) => { if (!geoC.has(k)) geoC.set(k, f()); return geoC.get(k); };
  const C = (rt, rb, h, seg, m, x, y, z, rx = 0, ry = 0, rz = 0) => put(cg(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), m, x, y, z, rx, ry, rz);
  const K = (r, h, seg, m, x, y, z, rx = 0) => put(cg(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), m, x, y, z, rx);
  const BALL = cg('ball', () => clayLumpy(new THREE.IcosahedronGeometry(1, 1), 0.12, 3));
  const blob = (m, x, y, z, sx, sy, sz, ry = 0) => put(BALL, m, x, y, z, 0, ry, 0, sx, sy, sz);
  const TOR = cg('tor', () => new THREE.TorusGeometry(0.42, 0.16, 6, 14));
  // segment orienté de p à q (rampes, fils, guirlandes)
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), X1 = new THREE.Vector3(1, 0, 0);
  function seg(p, q, t, m, world = false) {
    _a.set(...p); _b.set(...q); if (!world) { _a.applyMatrix4(F); _b.applyMatrix4(F); }
    _d.subVectors(_b, _a); const L = _d.length(); if (L < 1e-3) return;
    _M.compose(_P.addVectors(_a, _b).multiplyScalar(0.5), _Q.setFromUnitVectors(X1, _d.normalize()), _S.set(L, 1, 1));
    const mm = noelMat(m); let e = MG.get(mm); if (!e) { e = []; MG.set(mm, e); }
    e.push([cg(`s${t}`, () => new THREE.BoxGeometry(1, t, t)), _M.clone()]);
  }
  function flush(parent) {
    for (const [m, list] of MG) {
      let nv = 0, ni = 0;
      for (const [g] of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
      let ov = 0, oi = 0;
      for (const [g, mx] of list) {
        const gp = g.attributes.position, gn = g.attributes.normal, gu = g.attributes.uv; _N.getNormalMatrix(mx);
        for (let i = 0; i < gp.count; i++) {
          _v.fromBufferAttribute(gp, i).applyMatrix4(mx); P.set([_v.x, _v.y, _v.z], (ov + i) * 3);
          if (gn) { _v.fromBufferAttribute(gn, i).applyMatrix3(_N).normalize(); N.set([_v.x, _v.y, _v.z], (ov + i) * 3); }
          if (gu) { U[(ov + i) * 2] = gu.getX(i); U[(ov + i) * 2 + 1] = gu.getY(i); }
        }
        if (g.index) for (let i = 0; i < g.index.count; i++) I[oi + i] = g.index.getX(i) + ov; else for (let i = 0; i < gp.count; i++) I[oi + i] = i + ov;
        ov += gp.count; oi += g.index ? g.index.count : gp.count;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.computeBoundingSphere(); geo.computeBoundingBox();
      const mesh = new THREE.Mesh(geo, m); mesh.castShadow = !LOW; mesh.receiveShadow = true; mesh.userData.noClay = true; parent.add(mesh);
    }
    MG.clear();
  }

  // ---------- lumières de Noël (des points : très léger, ils brillent la nuit) ----------
  const BC = [0xff2a3c, 0x22e06a, 0xffd23f, 0x2f86ff, 0xff8a1f, 0xff4fd0, 0xfff4d8];
  const LP = [], LC = [];
  const bulb = (x, y, z, ci) => { LP.push(x, y, z); LC.push(ci); };
  const bulbL = (x, y, z, ci) => { _v.set(x, y, z).applyMatrix4(F); bulb(_v.x, _v.y, _v.z, ci); };
  function bulbLine(p, q, step, sag = 0, local = true, c0 = 0, only = -1) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = Math.max(1, Math.round(L / step));
    for (let i = 0; i <= n; i++) { const k = i / n; const f = local ? bulbL : bulb; f(lerp(p[0], q[0], k), lerp(p[1], q[1], k) - Math.sin(k * Math.PI) * sag, lerp(p[2], q[2], k), only >= 0 ? only : (c0 + i) % 6); }
  }

  // ======================================================================
  // 1. TOUTE LA VILLE DÉCORÉE
  // ======================================================================
  // chemins de terre → neige tapée, un peu sablée
  mat(0xb5946c).color.setHex(0xd8ccbc); mat(0x8c6a44).color.setHex(0xc9b7a2);
  // on enlève les arbres là où passent les nouvelles rues
  for (let i = clayTrees.length - 1; i >= 0; i--) { const g = clayTrees[i]; _v.setFromMatrixPosition(g.matrixWorld); if (inRects(g.position.x, g.position.z, 4)) { g.parent.remove(g); clayTrees.splice(i, 1); treeBase.splice(i, 1); } }
  // la déco de la ville se pose à la fin (explore.js appelle NOEL.finish()), pour décorer aussi le Quartier des Abonnés
  NOEL.finish = () => {
  scene.updateMatrixWorld(true);
  const deco = new THREE.Group(); deco.name = 'noel-deco'; scene.add(deco);
  {
    const isChar = (o) => { for (let p = o; p; p = p.parent) { if (p.userData && p.userData.armL) return true; if (!p.visible) return true; } return false; };
    const bb = new THREE.Box3(), cand = [];
    scene.traverse((o) => {
      if (!o.isMesh || o === ground || o.userData.noClay) return;
      if (o.geometry.type !== 'BoxGeometry') return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && m.transparent) return;
      if (isChar(o)) return;
      bb.setFromObject(o);
      const h = bb.max.y - bb.min.y, sx = bb.max.x - bb.min.x, sz = bb.max.z - bb.min.z;
      if (bb.min.x > 290 || bb.max.y > 40) return; // la Lune et l'espace : pas de guirlandes
      if (h < 2.2 || h > 26 || bb.min.y > 0.9 || sx < 2.4 || sz < 2.4 || sx > 46 || sz > 46) return;
      cand.push({ x0: bb.min.x, x1: bb.max.x, z0: bb.min.z, z1: bb.max.z, top: bb.max.y, a: sx * sz });
    });
    cand.sort((a, b) => b.a - a.a);
    const keep = [];
    for (const c of cand) {
      const cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2;
      if (keep.some((k) => cx > k.x0 - 0.3 && cx < k.x1 + 0.3 && cz > k.z0 - 0.3 && cz < k.z1 + 0.3 && c.top <= k.top + 0.5)) continue;
      keep.push(c);
    }
    F.identity();
    const step = LOW ? 1.0 : 0.62, o = 0.16;
    keep.forEach((c, n) => {
      const y = c.top - 0.12, x0 = c.x0 - o, x1 = c.x1 + o, z0 = c.z0 - o, z1 = c.z1 + o;
      // guirlande de sapin + lumières tout le tour du toit
      const corners = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
      for (let i = 0; i < 4; i++) {
        const p = corners[i], q = corners[(i + 1) % 4];
        seg(p, q, 0.26, 0x1f6b34, true);
        const ox = (p[0] + q[0]) / 2 > (c.x0 + c.x1) / 2 + 0.01 && p[0] === q[0] ? 0.18 : p[0] === q[0] ? -0.18 : 0, oz = p[2] === q[2] ? (p[2] > (c.z0 + c.z1) / 2 ? 0.18 : -0.18) : 0;
        bulbLine([p[0] + ox, p[1] - 0.1, p[2] + oz], [q[0] + ox, q[1] - 0.1, q[2] + oz], step, 0, false, n);
      }
      // une deuxième rangée qui pend en festons sur la façade avant (+z)
      if (!LOW && c.x1 - c.x0 > 4) {
        const nS = Math.max(2, Math.round((c.x1 - c.x0) / 3));
        for (let i = 0; i < nS; i++) { const a = lerp(x0, x1, i / nS), b = lerp(x0, x1, (i + 1) / nS); bulbLine([a, y - 0.35, z1 + 0.05], [b, y - 0.35, z1 + 0.05], 0.55, 0.45, false, i, i % 2 ? 0 : 2); }
      }
      // glaçons sous la guirlande, devant
      if (!LOW) for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.42) { const L = 0.25 + hash(x * 3.1 + n) * 0.55; K(0.06, L, 5, 0xdff3ff, x, y - 0.18 - L / 2, z1 + 0.02, Math.PI); }
      // couronnes aux deux coins de la façade
      if (c.x1 - c.x0 > 4.5 && c.top > 3) {
        const wy = clamp(c.top * 0.55, 1.9, 3.8);
        for (const wx of [c.x0 + 0.85, c.x1 - 0.85]) {
          put(TOR, 0x1f6b34, wx, wy, c.z1 + 0.14, 0, 0, 0, 1, 1, 1, true);
          B(0.32, 0.22, 0.12, 0xd8262b, wx, wy - 0.42, c.z1 + 0.22); // boucle
          bulb(wx - 0.3, wy + 0.25, c.z1 + 0.3, 0); bulb(wx + 0.3, wy + 0.2, c.z1 + 0.3, 2); bulb(wx, wy + 0.42, c.z1 + 0.3, 6);
        }
      }
      // sucres d'orge géants aux deux coins de la façade
      if (c.x1 - c.x0 > 4.5) for (const [cx, sgn] of [[c.x0 - 0.45, 1], [c.x1 + 0.45, -1]]) {
        const z = c.z1 + 0.5;
        for (let i = 0; i < 6; i++) C(0.13, 0.13, 0.3, 8, i % 2 ? 0xffffff : 0xd8262b, cx, 0.15 + i * 0.3, z);
        put(cg('crosse', () => new THREE.TorusGeometry(0.28, 0.13, 6, 10, Math.PI)), 0xd8262b, cx + sgn * 0.28, 1.8, z, 0, 0, 0, 1, 1, 1, true);
      }
    });
    // lumières dans tous les sapins de la ville
    for (const g of clayTrees) {
      if (!g.visible || g.position.x > 290) continue;
      const s = g.scale.x; _v.setFromMatrixPosition(g.matrixWorld);
      const layers = [[2.2, 2.4, 1.9], [1.75, 2.1, 3.3], [1.25, 1.9, 4.6]];
      layers.forEach(([r, h, ly], li) => { const n = LOW ? 3 : 6; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + li * 0.6 + _v.x; bulb(_v.x + Math.cos(a) * r * 0.62 * s, (ly - h * 0.28) * s, _v.z + Math.sin(a) * r * 0.62 * s, (k + li) % 6); } });
      if (hash(_v.x * 1.7 + _v.z) < 0.25) K(0.25 * s, 0.5 * s, 5, 0xf2c230, _v.x, 5.75 * s, _v.z); // une étoile dorée sur quelques-uns
    }
    flush(deco);
  }
  noelLights();
  };

  // ======================================================================
  // 2. LE VIEUX-SAINT-T DE NOËL : avenues québécoises
  // ======================================================================
  const VS = new THREE.Group(); VS.name = 'vieux-saint-t'; scene.add(VS);
  const signG = new THREE.Group(); VS.add(signG);
  const W = 0xfbfcff; // neige
  const IRON = 0x24262b, STONE = 0xd9d0c1, WOOD = 0x6b4a2f;
  const BRICKS = [0xa8432f, 0x93392a, 0xb8604a, 0x8d5a3e, 0xc9b9a2, 0xa94f3a, 0x9b4a3a, 0xbfa88a, 0x7e4b36];
  const DOORS = [0xc8102e, 0x1f6b34, 0x2456a6, 0xe0a422, 0x6a2c8a, 0x0f6b6b, 0xd94f8a];
  const TRIMS = [0xf4f1ea, 0x1f6b34, 0x22303f, 0xf4f1ea, 0x7a1e22];
  function sign(lines, w, h, x, y, z, ry, opt) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; signG.add(g); plane(w, h, signTex(lines, opt), 0, 0, 0, 0, g); return g; }
  const local2world = (x, y, z) => _v.set(x, y, z).applyMatrix4(F).toArray();

  // --- un plex : façade vers +z local. Retourne rien, ajoute ses murs à NOEL.coll
  function plex(x, z, ry, w, floors, seed, shop) {
    setFrame(x, z, ry);
    const r = (k) => hash(seed * 13.7 + k * 7.31);
    const D = 8, FH = 3.1, H = floors * FH + 0.5, fz = D / 2;
    const wall = BRICKS[Math.floor(r(1) * BRICKS.length)], trim = TRIMS[Math.floor(r(2) * TRIMS.length)];
    B(w, H, D, wall, 0, H / 2, 0);
    B(w + 0.06, 0.55, D + 0.06, 0x8b8f96, 0, 0.27, 0); // fondation en pierre
    B(w + 0.5, 0.5, D + 0.4, trim, 0, H + 0.2, 0.05); // corniche
    for (let i = 0; i < Math.floor(w / 1.1); i++) B(0.24, 0.42, 0.36, trim, -w / 2 + 0.55 + i * 1.1, H - 0.2, fz + 0.16); // corbeaux
    B(w + 0.42, 0.34, D + 0.34, W, 0, H + 0.6, 0.05); // neige sur le toit plat
    if (r(9) > 0.5) { B(1.2, 1.1, 1.2, 0x9c4a3a, -w / 2 + 1.2, H + 0.9, -1.5); B(1.3, 0.25, 1.3, W, -w / 2 + 1.2, H + 1.55, -1.5); }
    // lumières sur la corniche
    bulbLine([-w / 2 - 0.2, H - 0.05, fz + 0.45], [w / 2 + 0.2, H - 0.05, fz + 0.45], LOW ? 0.9 : 0.5, 0, true, seed);
    seg([-w / 2 - 0.2, H + 0.05, fz + 0.42], [w / 2 + 0.2, H + 0.05, fz + 0.42], 0.24, 0x1f6b34);
    const cols = Math.max(2, Math.round(w / 2.3));
    const colX = (c) => -w / 2 + (c + 0.5) * w / cols;
    const doorM = DOORS[Math.floor(r(3) * DOORS.length)], door2 = DOORS[Math.floor(r(4) * DOORS.length)];
    const win = (cx, y0) => {
      B(1.15, 1.55, 0.14, 0xf4f1ea, cx, y0, fz + 0.05); B(0.86, 1.22, 0.16, clayGlass, cx, y0, fz + 0.07);
      B(0.08, 1.22, 0.18, 0xf4f1ea, cx, y0, fz + 0.08); B(1.36, 0.22, 0.2, STONE, cx, y0 + 0.88, fz + 0.08);
      B(1.32, 0.12, 0.42, STONE, cx, y0 - 0.82, fz + 0.18); B(1.24, 0.12, 0.36, W, cx, y0 - 0.72, fz + 0.2);
    };
    const doorAt = (cx, y0, col) => {
      B(1.25, 2.3, 0.14, 0xf4f1ea, cx, y0 + 1.1, fz + 0.05); B(1.0, 2.1, 0.18, col, cx, y0 + 1.05, fz + 0.08);
      B(0.8, 0.3, 0.2, clayGlass, cx, y0 + 2.4, fz + 0.06);
      put(TOR, 0x1f6b34, cx, y0 + 1.45, fz + 0.24, 0, 0, 0, 0.62, 0.62, 0.62);
      B(0.22, 0.16, 0.1, 0xd8262b, cx, y0 + 1.18, fz + 0.3);
      bulbL(cx - 0.2, y0 + 1.6, fz + 0.36, 0); bulbL(cx + 0.22, y0 + 1.55, fz + 0.36, 2);
    };
    // rez-de-chaussée
    const stairSide = r(5) > 0.5 ? 1 : -1;
    if (shop) {
      const sw = w - 2.2;
      B(sw, 2.2, 0.16, clayGlass, -0.6 * stairSide, 1.55, fz + 0.07); B(sw + 0.3, 0.2, 0.22, trim, -0.6 * stairSide, 2.72, fz + 0.1); B(sw + 0.3, 0.2, 0.22, trim, -0.6 * stairSide, 0.45, fz + 0.1);
      for (let i = 1; i < 3; i++) B(0.1, 2.2, 0.2, trim, -0.6 * stairSide - sw / 2 + i * sw / 3, 1.55, fz + 0.1);
      doorAt(w / 2 * stairSide - 0.75 * stairSide, 0.4, doorM);
      // auvent rayé
      const aw = sw + 0.4, n = Math.max(4, Math.round(aw / 0.6));
      for (let i = 0; i < n; i++) B(aw / n, 0.08, 1.2, i % 2 ? 0xf4f1ea : shop.c, -0.6 * stairSide - aw / 2 + (i + 0.5) * aw / n, 3.0, fz + 0.62, 0, 0.35);
      bulbLine([-0.6 * stairSide - aw / 2, 2.75, fz + 1.2], [-0.6 * stairSide + aw / 2, 2.75, fz + 1.2], 0.45, 0, true, seed, 6);
      sign([{ t: shop.t, size: 70, y: 66, color: '#fff' }, { t: shop.s || '', size: 34, y: 112, color: '#ffe9a8' }], sw * 0.9, 0.85, ...local2world(-0.6 * stairSide, 3.55, fz + 0.12), ry, { w: 640, h: 140, bg: shop.bg, border: '#f4f1ea' });
    } else {
      for (let c = 0; c < cols; c++) { const cx = colX(c); if (c === 0 || c === cols - 1) { if ((c === 0) === (stairSide < 0)) continue; } win(cx, 1.75); }
      doorAt(colX(stairSide < 0 ? 0 : cols - 1) * 0.55, 0.4, doorM);
    }
    // marches devant la porte du bas
    B(1.6, 0.4, 0.8, STONE, shop ? w / 2 * stairSide - 0.75 * stairSide : colX(stairSide < 0 ? 0 : cols - 1) * 0.55, 0.2, fz + 0.4);
    // étages : balcon, porte, fenêtres, rampes
    for (let f = 1; f < floors; f++) {
      const y = f * FH + 0.4;
      B(w - 0.3, 0.2, 1.6, 0x5c6672, 0, y, fz + 0.8); B(w - 0.4, 0.1, 1.5, W, 0, y + 0.14, fz + 0.8);
      for (let c = 0; c < cols; c++) { if (c === (stairSide > 0 ? cols - 1 : 0)) doorAt(colX(c), y, door2); else win(colX(c), y + 1.45); }
      // garde-corps en fer
      const ry0 = y + 1.0;
      seg([-w / 2 + 0.2, ry0, fz + 1.55], [w / 2 - 0.2, ry0, fz + 1.55], 0.08, IRON);
      seg([-w / 2 + 0.2, y + 0.2, fz + 1.55], [w / 2 - 0.2, y + 0.2, fz + 1.55], 0.06, IRON);
      for (let xx = -w / 2 + 0.2; xx <= w / 2 - 0.19; xx += 0.42) seg([xx, y + 0.1, fz + 1.55], [xx, ry0, fz + 1.55], 0.05, IRON);
      for (const sx of [-1, 1]) seg([sx * (w / 2 - 0.2), ry0, fz + 1.55], [sx * (w / 2 - 0.2), ry0, fz + 0.1], 0.07, IRON);
      // guirlande verte + lumières sur le garde-corps, avec festons
      seg([-w / 2 + 0.2, ry0 + 0.08, fz + 1.6], [w / 2 - 0.2, ry0 + 0.08, fz + 1.6], 0.2, 0x1f6b34);
      const nS = Math.max(2, Math.round(w / 2.2));
      for (let i = 0; i < nS; i++) { const a = lerp(-w / 2 + 0.2, w / 2 - 0.2, i / nS), b = lerp(-w / 2 + 0.2, w / 2 - 0.2, (i + 1) / nS); bulbLine([a, ry0 + 0.05, fz + 1.68], [b, ry0 + 0.05, fz + 1.68], LOW ? 0.7 : 0.4, 0.35, true, i + seed); }
      // petit sapin décoré sur le balcon
      if (r(10 + f) > 0.45) {
        const tx = -stairSide * (w / 2 - 0.9);
        C(0.08, 0.1, 0.3, 5, WOOD, tx, y + 0.3, fz + 0.9); K(0.55, 1.1, 7, 0x2f7a3e, tx, y + 0.95, fz + 0.9); K(0.25, 0.4, 7, W, tx, y + 1.35, fz + 0.9);
        for (let k = 0; k < 5; k++) { const a = k * 1.3; bulbL(tx + Math.cos(a) * 0.38, y + 0.7 + k * 0.1, fz + 0.9 + Math.sin(a) * 0.38, k); }
        K(0.1, 0.22, 5, 0xf2c230, tx, y + 1.62, fz + 0.9);
      }
    }
    // escalier extérieur en fer, courbé jusqu'au trottoir (le classique de Montréal)
    if (floors >= 2) {
      const sx = stairSide * (w / 2 - 0.75), R = 1.6, cx = sx - stairSide * R, cz = fz + 1.6;
      const yTop = FH + 0.4, N = 12;
      const pt = (t, rad) => { const th = stairSide > 0 ? lerp(0, Math.PI / 2, t) : lerp(Math.PI, Math.PI / 2, t); return [cx + Math.cos(th) * rad, cz + Math.sin(th) * rad, th]; };
      for (let i = 0; i < N; i++) {
        const t = (i + 0.5) / N, [px, pz, th] = pt(t, R), yy = yTop * (1 - t) - 0.1;
        B(1.05, 0.1, 0.42, IRON, px, yy, pz, -th); B(0.95, 0.06, 0.34, W, px, yy + 0.08, pz, -th);
      }
      for (const rad of [R - 0.5, R + 0.5]) {
        let prev = null;
        for (let i = 0; i <= N; i += 2) {
          const t = i / N, [px, pz] = pt(t, rad), yy = yTop * (1 - t) - 0.1;
          seg([px, yy, pz], [px, yy + 0.95, pz], 0.05, IRON);
          if (prev) { seg(prev, [px, yy + 0.95, pz], 0.08, IRON); if (rad > R) bulbL(px, yy + 1.05, pz, i % 6); }
          prev = [px, yy + 0.95, pz];
        }
        const [ex, ez] = pt(1, rad); C(0.07, 0.07, 1.2, 6, IRON, ex, 0.6, ez); // limon qui touche au sol
      }
      // le dessous de l'escalier (limon)
      let prev = null; for (let i = 0; i <= N; i++) { const t = i / N, [px, pz] = pt(t, R), yy = yTop * (1 - t) - 0.2; if (prev) seg(prev, [px, yy, pz], 0.14, IRON); prev = [px, yy, pz]; }
      // garde-corps du palier
      const [ex, ez] = pt(1, R); const p0 = local2world(sx, 0, fz + 1.6), p1 = local2world(ex, 0, ez);
      NOEL.coll.push([Math.min(p0[0], p1[0]) - 0.6, Math.min(p0[2], p1[2]) - 0.6, Math.max(p0[0], p1[0]) + 0.6, Math.max(p0[2], p1[2]) + 0.6, yTop]);
    }
    const c0 = local2world(-w / 2, 0, -D / 2), c1 = local2world(w / 2, 0, D / 2 + (floors > 1 ? 1.6 : 0));
    NOEL.coll.push([Math.min(c0[0], c1[0]), Math.min(c0[2], c1[2]), Math.max(c0[0], c1[0]), Math.max(c0[2], c1[2]), H + 0.8]);
  }

  // --- lampadaire victorien avec couronne + boucle rouge
  const lamps = [];
  function lamp(x, z) {
    F.identity();
    C(0.18, 0.24, 0.5, 8, IRON, x, 0.25, z); C(0.09, 0.11, 4.0, 8, IRON, x, 2.2, z);
    B(0.55, 0.12, 0.55, IRON, x, 4.2, z); B(0.42, 0.62, 0.42, clayGlass, x, 4.55, z); K(0.4, 0.4, 4, IRON, x, 5.05, z); K(0.32, 0.22, 4, W, x, 5.17, z);
    put(TOR, 0x1f6b34, x, 3.2, z, 0, 0, 0, 0.75, 0.75, 0.75, true); put(TOR, 0x1f6b34, x, 3.2, z, 0, Math.PI / 2, 0, 0.75, 0.75, 0.75, true);
    B(0.26, 0.2, 0.26, 0xd8262b, x, 2.85, z);
    // spirale rouge et blanche (sucre d'orge) autour du poteau
    for (let i = 0; i < 8; i++) { const a = i * 1.1; B(0.06, 0.25, 0.25, i % 2 ? 0xffffff : 0xd8262b, x + Math.cos(a) * 0.12, 0.8 + i * 0.28, z + Math.sin(a) * 0.12, -a); }
    lamps.push([x, z]); NOEL.coll.push([x - 0.25, z - 0.25, x + 0.25, z + 0.25, 5]);
  }
  // --- lumières par-dessus la rue entre 2 lampadaires
  function across(p, q, i) { F.identity(); const a = [p[0], 4.3, p[1]], b = [q[0], 4.3, q[1]]; const n = 10; let prev = a; for (let k = 1; k <= n; k++) { const t = k / n; const pt = [lerp(a[0], b[0], t), 4.3 - Math.sin(t * Math.PI) * 0.9, lerp(a[2], b[2], t)]; seg(prev, pt, 0.04, IRON, true); prev = pt; } bulbLine(a, b, 0.45, 0.9, false, i); }
  // --- banc de neige le long du trottoir
  function snowbank(x0, z0, x1, z1, seed) { F.identity(); const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / (LOW ? 2.2 : 1.4)), ang = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i <= n; i++) { const t = i / n, h = hash(i * 3.7 + seed); if (h < 0.12) continue; blob(W, lerp(x0, x1, t), 0.1, lerp(z0, z1, t), 1.0 + h * 0.6, 0.45 + h * 0.4, 0.75, ang); } }
  // --- char enneigé
  function car(x, z, ry, color) {
    setFrame(x, z, ry);
    B(3.6, 0.9, 1.7, color, 0, 0.75, 0); B(2.1, 0.75, 1.55, color, -0.2, 1.5, 0); B(1.9, 0.5, 1.6, clayGlass, -0.2, 1.5, 0);
    for (const [wx, wz] of [[-1.2, 0.8], [1.2, 0.8], [-1.2, -0.8], [1.2, -0.8]]) C(0.36, 0.36, 0.3, 10, 0x1d1d1f, wx, 0.36, wz, Math.PI / 2);
    blob(W, -0.2, 1.95, 0, 1.2, 0.35, 0.85); blob(W, 1.2, 1.22, 0, 0.6, 0.18, 0.8); blob(W, -1.4, 1.2, 0, 0.45, 0.15, 0.8);
    const a = local2world(-1.8, 0, -0.9), b = local2world(1.8, 0, 0.9); NOEL.coll.push([Math.min(a[0], b[0]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[2], b[2]), 2]);
  }
  // --- abri Tempo (le garage d'hiver en toile, ben québécois)
  const TOILE = new THREE.MeshLambertMaterial({ color: 0xeef1f5, side: THREE.DoubleSide });
  function tempo(x, z, ry) {
    setFrame(x, z, ry);
    const L = 6, n = 7; let prev = null;
    for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; const p = [Math.cos(a) * 1.6, 0.2 + Math.sin(a) * 2.2, 0]; if (prev) for (let k = 0; k < n; k++) seg([prev[0], prev[1], -L / 2 + k * L / (n - 1)], [p[0], p[1], -L / 2 + k * L / (n - 1)], 0.06, 0x9aa3ad); prev = p; }
    // la toile : un demi-cylindre
    put(cg('tempo', () => new THREE.CylinderGeometry(1.65, 1.65, L, 16, 1, true, -Math.PI / 2, Math.PI)), TOILE, 0, 0.2, 0, Math.PI / 2, 0, 0, 1, 1, 1.33);
    blob(W, 0, 2.55, 0, 1.0, 0.22, 2.6);
    const a = local2world(-1.7, 0, -L / 2), b = local2world(1.7, 0, L / 2); NOEL.coll.push([Math.min(a[0], b[0]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[2], b[2]), 2.6]);
  }

  // ---------- sol : rues, trottoirs, place ----------
  F.identity();
  const RC = 0xc8c3bd, SC = 0xe9e6e1, PC = 0xe4dccd;
  patch((AV.x0 + AV.x1) / 2, AZ, AV.x1 - AV.x0, ROAD * 2, RC); // avenue du Père-Noël
  patch(AX, (RL.z0 + RL.z1) / 2, ROAD * 2, RL.z1 - RL.z0, RC); // rue des Lutins
  patch(-64, AZ, 72, 6, 0xd8ccbc); // chemin qui relie la ville au Vieux-Saint-T
  for (const s of [-1, 1]) {
    patch((AV.x0 + AV.x1) / 2, AZ + s * (ROAD + WALK / 2), AV.x1 - AV.x0, WALK, SC);
    patch(AX + s * (ROAD + WALK / 2), (RL.z0 + RL.z1) / 2, WALK, RL.z1 - RL.z0, SC);
  }
  { const p = patch(AX, AZ, PZ * 2, PZ * 2, PC); p.position.y = 0.03; }
  // traces de pneus dans la rue
  for (const dz of [-1.6, 1.6]) { const p = patch((AV.x0 + AV.x1) / 2, AZ + dz, AV.x1 - AV.x0, 0.7, 0xb5aca3); p.position.y = 0.025; }
  for (const dx of [-1.6, 1.6]) { const p = patch(AX + dx, (RL.z0 + RL.z1) / 2, 0.7, RL.z1 - RL.z0, 0xb5aca3); p.position.y = 0.025; }
  NOEL.roads.push([(AV.x0 + AV.x1) / 2, AZ, AV.x1 - AV.x0, ROAD * 2 + 2], [AX, (RL.z0 + RL.z1) / 2, ROAD * 2 + 2, RL.z1 - RL.z0], [-64, AZ, 72, 5], [AX, AZ, PZ * 2, PZ * 2]);

  // ---------- les plex ----------
  const SHOPS = [
    { t: 'DÉPANNEUR DU COIN', s: 'lait · pain · gomme · bonbons', c: 0xc8102e, bg: '#b3122a' },
    { t: 'BOULANGERIE ST-T', s: 'tourtières · bûches de Noël', c: 0x8a5a2b, bg: '#6b3f1f' },
    { t: 'CASSE-CROÛTE', s: 'poutine · hot-dogs steamés', c: 0xe0a422, bg: '#c2410c' },
    { t: 'CHOCOLATERIE', s: 'chocolat chaud · sucre à la crème', c: 0x6b3f1f, bg: '#4a2512' },
    { t: 'MAGASIN DE JOUETS', s: 'cadeaux pour toute la ville', c: 0x2456a6, bg: '#1d4fa8' },
    { t: 'FROMAGERIE', s: 'fromage en grains frais du jour', c: 0xe0c040, bg: '#a1781a' },
    { t: 'FRIPERIE', s: 'tuques · mitaines · foulards', c: 0x6a2c8a, bg: '#5b2378' },
    { t: 'LIBRAIRIE', s: 'contes de Noël', c: 0x1f6b34, bg: '#1f6b34' },
    { t: 'PÂTISSERIE', s: 'beignes · pets de sœur', c: 0xd94f8a, bg: '#b8326c' },
    { t: 'BAGELS DU VIEUX', s: 'cuits au four à bois', c: 0xb8604a, bg: '#8f3b2a' },
  ];
  let seed = 1, shopI = 0;
  function row(fixed, from, to, side, alongX) {
    // side = +1 : bâtiments du côté + de la rue ; façades tournées vers la rue
    const fl = (alongX ? AZ : AX) + side * (ROAD + WALK);
    let p = from;
    while (p + 5.8 <= to) {
      const w = 6.2 + Math.floor(hash(seed * 2.3) * 3) * 0.8, fl3 = hash(seed * 5.1) > 0.55 ? 3 : 2;
      const c = p + w / 2, shop = (hash(seed * 9.7) > 0.62 && shopI < SHOPS.length) ? SHOPS[shopI++] : null;
      if (alongX) plex(c, fl + side * 4, side > 0 ? Math.PI : 0, w, fl3, seed, shop);
      else plex(fl + side * 4, c, side > 0 ? -Math.PI / 2 : Math.PI / 2, w, fl3, seed, shop);
      p += w + (hash(seed * 3.3) > 0.82 ? 1.6 : 0.02); seed++;
    }
  }
  // avenue du Père-Noël (est et ouest de la place), des deux côtés
  for (const s of [-1, 1]) { row(0, AX + PZ + 1, AV.x1 - 1, s, true); row(0, AV.x0 + 1, AX - PZ - 1, s, true); }
  // rue des Lutins (nord et sud de la place), des deux côtés
  for (const s of [-1, 1]) { row(0, RL.z0 + 1, AZ - PZ - 1, s, false); row(0, AZ + PZ + 1, RL.z1 - 1, s, false); }

  // ---------- lampadaires, lumières par-dessus la rue, bancs de neige ----------
  const curb = ROAD + 0.6;
  let li = 0;
  for (let x = AV.x0 + 4; x <= AV.x1 - 2; x += 9) { if (Math.abs(x - AX) < PZ + 1) continue; lamp(x, AZ - curb); lamp(x, AZ + curb); across([x, AZ - curb], [x, AZ + curb], li++); }
  for (let z = RL.z0 + 4; z <= RL.z1 - 2; z += 9) { if (Math.abs(z - AZ) < PZ + 1) continue; lamp(AX - curb, z); lamp(AX + curb, z); across([AX - curb, z], [AX + curb, z], li++); }
  for (const s of [-1, 1]) {
    snowbank(AV.x0 + 1, AZ + s * (ROAD + 0.15), AX - PZ - 1, AZ + s * (ROAD + 0.15), 1 + s);
    snowbank(AX + PZ + 1, AZ + s * (ROAD + 0.15), AV.x1 - 1, AZ + s * (ROAD + 0.15), 5 + s);
    snowbank(AX + s * (ROAD + 0.15), RL.z0 + 1, AX + s * (ROAD + 0.15), AZ - PZ - 1, 9 + s);
    snowbank(AX + s * (ROAD + 0.15), AZ + PZ + 1, AX + s * (ROAD + 0.15), RL.z1 - 1, 13 + s);
  }
  // chars stationnés, enneigés
  car(-112, AZ + 2.0, 0, 0xc8102e); car(-171, AZ - 2.0, Math.PI, 0x2456a6); car(AX + 2.0, -36, Math.PI / 2, 0x1f6b34); car(AX - 2.0, 44, -Math.PI / 2, 0xe0a422); car(-123, AZ - 2.0, Math.PI, 0xf4f1ea);
  // abris Tempo au bout des rues
  tempo(-185, AZ - 11, 0); tempo(AX + 11, 68, Math.PI / 2);

  // ---------- arche d'entrée en sucre d'orge ----------
  F.identity();
  for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) C(0.4, 0.4, 0.5, 10, i % 2 ? 0xffffff : 0xd8262b, -99, 0.25 + i * 0.5, AZ + s * 4.2); K(0.5, 0.5, 10, W, -99, 6.25, AZ + s * 4.2); }
  B(1.0, 1.2, 9.6, 0xd8262b, -99, 6.4, AZ); B(1.1, 0.3, 9.8, W, -99, 7.1, AZ);
  bulbLine([-98.4, 5.8, AZ - 4.6], [-98.4, 5.8, AZ + 4.6], 0.4, 0, true, 0);
  sign([{ t: '🎄 VIEUX-SAINT-T 🎄', size: 66, y: 62, color: '#ffffff' }, { t: 'AVENUES DE NOËL', size: 40, y: 112, color: '#ffd23f' }], 8.4, 1.6, -98.4, 6.4, AZ, Math.PI / 2, { w: 760, h: 150, bg: '#1f6b34', border: '#ffffff' });
  NOEL.coll.push([-99.5, AZ - 4.7, -98.5, AZ - 3.7, 7], [-99.5, AZ + 3.7, -98.5, AZ + 4.7, 7]);

  // ---------- panneaux de rue bleus (style québécois) ----------
  const corner = [[AX + ROAD + 0.8, AZ + PZ + 0.5], [AX - ROAD - 0.8, AZ - PZ - 0.5], [AX + PZ + 0.5, AZ - ROAD - 0.8], [AX - PZ - 0.5, AZ + ROAD + 0.8]];
  corner.forEach(([x, z], i) => {
    F.identity(); C(0.07, 0.07, 3.2, 6, 0x6b6f75, x, 1.6, z); NOEL.coll.push([x - 0.15, z - 0.15, x + 0.15, z + 0.15, 3]);
    const opt = { w: 512, h: 110, bg: '#1d4fa8', border: '#ffffff' };
    const g1 = sign([{ t: 'Avenue du Père-Noël', size: 50, y: 66, color: '#fff' }], 2.4, 0.5, x, 3.05, z, 0, opt); g1.children[0].material.side = THREE.DoubleSide;
    const g2 = sign([{ t: 'Rue des Lutins', size: 52, y: 66, color: '#fff' }], 2.0, 0.5, x, 2.45, z, Math.PI / 2, opt); g2.children[0].material.side = THREE.DoubleSide;
  });

  // ---------- Place du Marché de Noël ----------
  F.identity();
  // le grand sapin
  C(0.6, 0.8, 2.4, 10, WOOD, AX, 1.2, AZ);
  const TL = [[5.2, 4.6, 3.2], [4.3, 4.2, 6.2], [3.3, 3.8, 9.0], [2.3, 3.4, 11.6], [1.3, 2.8, 13.8]];
  TL.forEach(([r, h, y], i) => { K(r, h, 14, 0x2a7339, AX, y, AZ); K(r * 0.45, h * 0.4, 14, W, AX, y + h * 0.32, AZ); });
  for (let i = 0; i < (LOW ? 90 : 170); i++) { const t = i / 170, y = 2 + t * 12, r = lerp(4.6, 0.6, t) * 0.92, a = i * 0.62; bulb(AX + Math.cos(a) * r, y - 0.6, AZ + Math.sin(a) * r, i % 6); }
  const BOULES = [0xe0343b, 0xf2c230, 0x2c6fd1, 0xe86aa8, 0xf4f4f4].map((c) => new THREE.MeshPhongMaterial({ color: c, shininess: 90 }));
  for (let i = 0; i < 26; i++) { const t = hash(i * 7.7), y = 2.6 + t * 10, r = lerp(4.5, 0.8, t) * 0.95, a = hash(i * 3.1) * 6.28; put(cg('boule', () => new THREE.SphereGeometry(0.3, 10, 8)), BOULES[i % 5], AX + Math.cos(a) * r, y - 0.8, AZ + Math.sin(a) * r, 0, 0, 0, 1, 1, 1, true); }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), new THREE.MeshBasicMaterial({ color: 0xffd23f })); star.position.set(AX, 15.6, AZ); star.scale.set(1, 1.3, 0.45); star.userData.noClay = true; VS.add(star);
  // clôture de cadeaux au pied du sapin
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, rr = 3.2 + hash(i) * 0.8, s = 0.6 + hash(i * 2) * 0.5; B(s, s, s, [0xc8102e, 0x2456a6, 0x1f6b34, 0xe0a422, 0x6a2c8a][i % 5], AX + Math.cos(a) * rr, s / 2, AZ + Math.sin(a) * rr, a); B(s + 0.04, 0.12, 0.16, 0xf2c230, AX + Math.cos(a) * rr, s, AZ + Math.sin(a) * rr, a); }
  NOEL.coll.push([AX - 2.4, AZ - 2.4, AX + 2.4, AZ + 2.4, 14]);
  // chalets du marché
  const STANDS = [
    ['TIRE D\'ÉRABLE', '#8a4b12'], ['CHOCOLAT CHAUD', '#4a2512'], ['TOURTIÈRE', '#7a1e22'], ['BEIGNES', '#b8326c'],
    ['CADEAUX', '#1d4fa8'], ['BOULES DE NOËL', '#1f6b34'], ['QUEUES DE CASTOR', '#6b3f1f'], ['TUQUES', '#c8102e'],
  ];
  STANDS.forEach(([t, bg], i) => {
    const a = (i + 0.5) / STANDS.length * Math.PI * 2, rr = 9.4;
    const x = AX + Math.cos(a) * rr, z = AZ + Math.sin(a) * rr, ry = Math.atan2(AX - x, AZ - z); // façade vers le sapin
    setFrame(x, z, ry);
    B(3.0, 2.4, 2.2, 0x8a5a2b, 0, 1.2, 0); B(2.4, 0.9, 0.14, clayGlass, 0, 1.4, 1.1); B(3.2, 0.2, 0.8, 0x6b4a2f, 0, 0.95, 1.4);
    // toit en pente (2 pans) + neige
    for (const s of [-1, 1]) { put(clayBoxGeo(1.95, 0.18, 2.8, 1), 0xc8102e, s * 0.85, 2.85, 0, 0, 0, -s * 0.55); put(clayBoxGeo(1.9, 0.14, 2.7, 2), W, s * 0.85, 2.98, 0, 0, 0, -s * 0.55); }
    bulbLine([-1.6, 2.35, 1.25], [1.6, 2.35, 1.25], 0.32, 0.12, true, i);
    for (let k = 0; k < 3; k++) B(0.3, 0.3, 0.3, [0xe0343b, 0xf2c230, 0x2c6fd1][k], -0.7 + k * 0.7, 1.2, 1.55);
    sign([{ t, size: 56, y: 60, color: '#fff' }], 2.6, 0.5, ...local2world(0, 2.45, 1.16), ry, { w: 512, h: 100, bg, border: '#f4f1ea' });
    const c0 = local2world(-1.6, 0, -1.2), c1 = local2world(1.6, 0, 1.8); NOEL.coll.push([Math.min(c0[0], c1[0]), Math.min(c0[2], c1[2]), Math.max(c0[0], c1[0]), Math.max(c0[2], c1[2]), 3]);
  });
  // bancs + lampadaires de la place
  for (const [x, z] of [[AX - PZ + 1, AZ - PZ + 1], [AX + PZ - 1, AZ - PZ + 1], [AX - PZ + 1, AZ + PZ - 1], [AX + PZ - 1, AZ + PZ - 1]]) lamp(x, z);
  sign([{ t: 'PLACE DU MARCHÉ DE NOËL', size: 58, y: 66, color: '#fff' }, { t: 'ouvert jusqu\'au 24 décembre', size: 34, y: 112, color: '#ffe9a8' }], 5.6, 1.1, AX + PZ - 0.2, 2.2, AZ - 5.5, Math.PI / 2, { w: 700, h: 140, bg: '#c8102e', border: '#ffffff' });
  { F.identity(); const x = AX + PZ - 0.25; C(0.08, 0.08, 2.8, 6, WOOD, x, 1.4, AZ - 8.1); C(0.08, 0.08, 2.8, 6, WOOD, x, 1.4, AZ - 2.9); NOEL.coll.push([x - 0.2, AZ - 8.3, x + 0.2, AZ - 2.7, 3]); }

  // ---------- le Père Noël, son traîneau et ses rennes ----------
  const sled = new THREE.Group(); sled.position.set(AX - 7.5, 0, AZ + 9.5); sled.rotation.y = 0.6; VS.add(sled);
  {
    const sm = (c) => noelMat(c);
    const b = (w, h, d, c, x, y, z, p = sled) => { const m = new THREE.Mesh(clayBoxGeo(w, h, d, 1), sm(c)); m.position.set(x, y, z); m.castShadow = !LOW; p.add(m); return m; };
    b(2.2, 1.0, 3.2, 0xc8102e, 0, 1.0, 0); b(2.3, 1.2, 0.4, 0xc8102e, 0, 1.6, -1.5); b(2.3, 0.14, 3.4, 0xf2c230, 0, 1.55, 0);
    for (const s of [-1, 1]) { b(0.12, 0.12, 3.8, 0xf2c230, s * 0.9, 0.2, 0.1); b(0.12, 0.5, 0.12, 0xf2c230, s * 0.9, 0.45, -1.2); b(0.12, 0.5, 0.12, 0xf2c230, s * 0.9, 0.45, 1.2); }
    b(1.4, 0.9, 1.0, 0x6b3f1f, 0, 1.9, -0.9); b(1.42, 0.12, 1.02, 0xf2c230, 0, 2.3, -0.9); // poche de cadeaux
    const santa = character({ shirt: 0xc8102e, pants: 0xc8102e, arm: 0xc8102e, boots: 0x1d1d1f, beard: false, hat: 'tuque', hatColor: 0xc8102e, pos: [0, 1.0, 0.4], parent: sled });
    const beard = new THREE.Mesh(clayBoxGeo(0.86, 0.55, 0.3, 2), sm(0xffffff)); beard.position.set(0, 0.2, 0.36); santa.userData.head.add(beard);
    b(1.04, 0.2, 0.6, 0x1d1d1f, 0, 1.0, 0, santa); b(0.2, 0.2, 0.08, 0xf2c230, 0, 1.0, 0.3, santa); b(0.12, 0.9, 0.06, 0xffffff, 0, 1.52, 0.28, santa);
    santa.userData.legL.rotation.x = santa.userData.legR.rotation.x = -1.4; santa.position.y = 1.0;
    NOEL.chars.push([santa, 'wave']);
    for (let i = 0; i < 2; i++) for (const s of [-1, 1]) {
      const rd = new THREE.Group(); rd.position.set(s * 0.8, 0, 3.4 + i * 2.4); sled.add(rd);
      b(0.8, 0.9, 1.8, 0x8a5a2b, 0, 1.4, 0, rd); for (const [lx, lz] of [[-0.25, -0.6], [0.25, -0.6], [-0.25, 0.6], [0.25, 0.6]]) b(0.18, 1.0, 0.18, 0x6b3f1f, lx, 0.5, lz, rd);
      b(0.5, 0.6, 0.7, 0x8a5a2b, 0, 2.1, 0.95, rd); b(0.52, 0.42, 0.55, 0x8a5a2b, 0, 2.5, 1.05, rd);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: i === 1 && s < 0 ? 0xff2a2a : 0x2b1a12 })); nose.position.set(0, 2.5, 1.35); rd.add(nose);
      for (const e of [-1, 1]) { b(0.07, 0.6, 0.07, 0x5a3a22, e * 0.2, 3.0, 0.9, rd); b(0.32, 0.07, 0.07, 0x5a3a22, e * 0.3, 3.15, 0.9, rd); }
      b(0.82, 0.14, 0.4, 0xc8102e, 0, 1.85, 0.6, rd); rd.userData.bob = i * 2 + (s > 0 ? 1 : 0);
      NOEL.chars.push([rd, 'renne']);
    }
    b(2.0, 0.08, 0.08, IRON, 0, 1.4, 2.2); // attelage
    clayify(sled);
    _v.set(0, 0, 0); const sw = sled.position; NOEL.coll.push([sw.x - 2.6, sw.z - 2.6, sw.x + 2.6, sw.z + 2.6, 2.5]);
  }
  // une chorale qui chante devant le sapin + des enfants
  {
    const cols = [0x2456a6, 0x1f6b34, 0x6a2c8a, 0xe0a422, 0xc8102e];
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 0.15 + i * 0.16, x = AX + Math.cos(a) * 6.2, z = AZ + Math.sin(a) * 6.2;
      const ch = character({ shirt: cols[i], pants: 0x2a2f3d, hat: 'tuque', hatColor: [0xc8102e, 0xffffff, 0x1f6b34, 0xd94f8a, 0x2456a6][i], pos: [x, 0, z], ry: Math.atan2(AX - x, AZ - z) + Math.PI, parent: VS });
      const bk = new THREE.Mesh(clayBoxGeo(0.5, 0.6, 0.08, 1), noelMat(0x7a1e22)); bk.position.set(0, -1.0, 0.25); bk.rotation.x = -0.6; ch.userData.armR.add(bk);
      clayify(ch); NOEL.chars.push([ch, 'sing']);
    }
    const kids = [[-128, AZ + 1.5, 0xe0343b], [-158, AZ - 1.0, 0x22a06a], [AX + 1.0, -30, 0xf2c230], [AX - 1.0, 40, 0x2f86ff]];
    kids.forEach(([x, z, c], i) => { const k = character({ shirt: c, pants: 0x2a2f3d, hat: 'tuque', hatColor: 0xffffff, pos: [x, 0, z], ry: i * 1.7, parent: VS }); k.scale.setScalar(0.7); clayify(k); NOEL.chars.push([k, 'cheer']); });
  }
  flush(VS);

  // ---------- les points de lumière ----------
  function noelLights() {
  const n = LP.length / 3;
  const lgeo = new THREE.BufferGeometry(); lgeo.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3));
  const col = new Float32Array(n * 3), base = [], _c = new THREE.Color();
  for (let i = 0; i < n; i++) { _c.setHex(BC[LC[i] % BC.length]); col.set([_c.r, _c.g, _c.b], i * 3); base.push(_c.r, _c.g, _c.b); }
  lgeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dotT = texCanvas(64, 64, (ctx) => { const g = ctx.createRadialGradient(32, 26, 2, 32, 32, 30); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffffff'); g.addColorStop(0.75, '#d8d8d8'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(32, 32, 30, 0, 7); ctx.fill(); });
  const glowT = texCanvas(64, 64, (ctx) => { const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); });
  const core = new THREE.Points(lgeo, new THREE.PointsMaterial({ size: 0.36, map: dotT, vertexColors: true, alphaTest: 0.45, fog: true }));
  const glow = new THREE.Points(lgeo, new THREE.PointsMaterial({ size: 1.3, map: glowT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.2, fog: true }));
  core.frustumCulled = glow.frustumCulled = false; core.userData.noClay = glow.userData.noClay = true; glow.renderOrder = 2;
  scene.add(core, glow);
  NOEL.lights = { col, base, n, core, glow, star, sled };
  }

  // ---------- lieux pour « Trouve ta place » et la carte ----------
  NOEL.places.push(
    { id: 'vieux', e: '🎄', n: 'Le Vieux-Saint-T de Noël', d: "Le quartier des avenues de Noël : des plex en brique avec escaliers en fer, des balcons pleins de lumières, des couronnes sur toutes les portes et des bancs de neige partout. Suis le chemin vers l'ouest, passe sous l'arche en sucre d'orge !", x: -93, z: AZ, f: 0, j: 22, yaw: Math.PI / 2 },
    { id: 'avnoel', e: '🎅', n: 'Avenue du Père-Noël', d: "La grande avenue du Vieux-Saint-T : dépanneur, boulangerie, casse-croûte, chocolaterie, magasin de jouets… et des lumières par-dessus la rue.", x: -116, z: AZ, f: 0, j: 22, yaw: Math.PI / 2 },
    { id: 'lutins', e: '🧝', n: 'Rue des Lutins', d: "La rue des lutins, avec ses escaliers qui tournent jusqu'au trottoir, ses chars enneigés et son abri Tempo.", x: AX, z: -30, f: 0, j: 22 },
    { id: 'marche', e: '🎁', n: 'Place du Marché de Noël', d: "Le grand sapin de 15 mètres, les chalets (tire d'érable, chocolat chaud, tourtière, beignes, queues de castor), la chorale et le Père Noël dans son traîneau avec ses rennes.", x: AX, z: AZ, f: 13, j: 22 },
  );
  Object.assign(NOEL.short, { vieux: 'Vieux-Saint-T', avnoel: 'Av. du Père-Noël', lutins: 'Rue des Lutins', marche: 'Marché de Noël' });
}

// ---------- boucle : scintillement + lueur la nuit + persos ----------
function noelUpdate(t) {
  const L = NOEL.lights; if (!L) return;
  const night = CLAY.night || 0;
  L.glow.material.opacity = 0.12 + night * 0.75; L.glow.material.size = 1.0 + night * 0.9;
  // scintillement : une lumière sur 7 baisse, puis remonte, en vague
  const ph = Math.floor(t * 2.5);
  if (ph !== L.ph) {
    L.ph = ph; const c = L.col, b = L.base, dim = 0.25;
    for (let i = 0; i < L.n; i++) { const off = ((i * 7 + ph) % 7) === 0; const k = off ? dim : 1; c[i * 3] = b[i * 3] * k; c[i * 3 + 1] = b[i * 3 + 1] * k; c[i * 3 + 2] = b[i * 3 + 2] * k; }
    L.core.geometry.attributes.color.needsUpdate = true;
  }
  L.star.rotation.y = t * 0.8;
  for (const [ch, mode] of NOEL.chars) {
    if (mode === 'renne') { ch.position.y = Math.abs(Math.sin(t * 2 + ch.userData.bob)) * 0.08; continue; }
    anim(ch, t, mode, ch.position.x);
  }
}
window.__scene = scene; window.__THREE = THREE; // pour les captures de test
