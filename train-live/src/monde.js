// Le monde 3D : voie, train, décors, caméra. dessine(etat, dt) est appelé à chaque image.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { pisteX, pisteY, ecart, mondeA, noMonde, MONDES, LONGUEUR_MONDE, LONGUEUR_FOURCHE } from './piste.mjs';
import * as M from './modeles.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), borne = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const doux = t => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };
const hasard = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PAL = {}; for (const [k, v] of Object.entries(M.PALETTES)) { PAL[k] = { ...v }; for (const c of ['haut', 'bas', 'brume', 'sol', 'sol2', 'bois', 'soleil', 'ambiant', 'meteo']) PAL[k][c] = new THREE.Color(v[c]); }

export function creeMonde(toile, { qualite = 2, mobile = false } = {}) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: qualite > 0 || mobile, powerPreference: 'high-performance' });
  rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 0.92; rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.3, 900); scene.fog = new THREE.Fog('#fff', mobile ? 55 : 70, mobile ? 175 : 300), PORTEE = mobile ? 115 : 175;
  const soleil = new THREE.DirectionalLight('#fff', 2.5), hemi = new THREE.HemisphereLight('#fff', '#888', 1.5);
  soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); Object.assign(soleil.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); soleil.shadow.bias = -0.0012; soleil.shadow.normalBias = 0.05;
  scene.add(soleil, soleil.target, hemi);

  // ---- ciel
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { haut: { value: new THREE.Color() }, bas: { value: new THREE.Color() }, etoiles: { value: 0 }, boreale: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 haut, bas; uniform float etoiles, boreale, t;
      float h(vec2 v){ return fract(sin(dot(v, vec2(12.98, 78.23))) * 43758.5); }
      void main(){ vec3 n = normalize(p); vec3 c = mix(bas, haut, smoothstep(-.04, .3, n.y));
        vec2 g = vec2(atan(n.x, n.z) * 34., n.y * 60.); vec2 f = fract(g) - .5; float e = h(floor(g));
        c += etoiles * step(.93, e) * smoothstep(.16, .0, length(f)) * smoothstep(.08, .3, n.y) * (.6 + .5 * sin(t * 2. + e * 90.));
        float a = atan(n.x, -n.z); float o = n.y - .2 - .07 * sin(a * 3. + t * .25) - .035 * sin(a * 8. - t * .4);
        float r = smoothstep(0., .025, o) * exp(-o * 6.5) * (.55 + .45 * sin(a * 42. + sin(a * 9.) * 3. + t));
        c += boreale * r * mix(vec3(.1, 1., .55), vec3(.75, .2, 1.), clamp(o * 3.4, 0., 1.)) * 1.1;
        gl_FragColor = vec4(c, 1.); }` })); ciel.frustumCulled = false; scene.add(ciel);

  // ---- sol : une grille qui suit le train, recalculée seulement quand on avance d'une case
  const SX = 46, SZ = 52, CASE = 6, solG = new THREE.PlaneGeometry(1, 1, SX, SZ); { const ix = solG.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } } solG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(solG.attributes.position.count * 3), 3));
  const sol = new THREE.Mesh(solG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })); sol.receiveShadow = true; sol.frustumCulled = false; scene.add(sol);
  const bosse = (x, s) => Math.sin(x * 0.075 + s * 0.031) * 2.6 + Math.sin(x * 0.17 - s * 0.083) * 1.2 + Math.sin(s * 0.052 + 2) * 1.8;
  const solY = (x, s) => { const l = Math.abs(x - pisteX(s)); return -17 + bosse(x, s) + doux((l - 26) / 80) * 15 * (0.6 + 0.4 * Math.sin(s * 0.027 + (x > 0 ? 1.5 : 0))); };
  let solCase = null; const col = new THREE.Color(), col2 = new THREE.Color();
  const melange = s => { const m = noMonde(s), r = s - m * LONGUEUR_MONDE, a = PAL[mondeA(s).id], b = PAL[mondeA(s + LONGUEUR_MONDE).id]; return [a, b, doux((r - LONGUEUR_MONDE + 24) / 24)]; };
  function refaitSol(d) {
    const c = Math.floor(d / CASE); if (c !== solCase) {
      solCase = c; const P = solG.attributes.position, K = solG.attributes.color;
      for (let j = 0; j <= SZ; j++) { const s = (c - 8 + j) * CASE, [a, b, t] = melange(s); for (let i = 0; i <= SX; i++) { const u = (i / SX - 0.5) * 2, x = Math.sign(u) * (Math.abs(u) * 60 + u * u * 95), y = solY(x, s), n = j * (SX + 1) + i;
        P.setXYZ(n, x, y, -s); const h = borne(0.5 + (bosse(x, s) + 0.6 * Math.sin(x * 0.41 + s * 0.29)) / 6, 0, 1); col.copy(a.sol2).lerp(a.sol, h); if (t) col.lerp(col2.copy(b.sol2).lerp(b.sol, h), t); K.setXYZ(n, col.r, col.g, col.b); } }
      P.needsUpdate = K.needsUpdate = true; solG.computeVertexNormals();
    }
    sol.position.z = d;
  }

  // ---- outils d'instances
  const T = new THREE.Object3D(), tous = [];
  function lot(geo, mat, max, ombre = true) { const m = new THREE.InstancedMesh(geo, mat, max); m.castShadow = ombre; m.receiveShadow = ombre; m.frustumCulled = false; m.count = 0; m.max = max; scene.add(m); tous.push(m); return m; }
  const ajoute = (m, c) => { if (m.count >= m.max) return; T.updateMatrix(); m.setMatrixAt(m.count, T.matrix); if (c) m.setColorAt(m.count, c); m.count++; };
  const boite = new THREE.BoxGeometry(1, 1, 1), boisMat = new THREE.MeshStandardMaterial({ roughness: 0.8 }), railMat = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.5 }), brille = new THREE.MeshBasicMaterial();
  const traverses = lot(boite, boisMat, 420), rails = lot(boite, railMat, 420), railsLum = lot(boite, brille, 420, false), poutres = lot(boite, boisMat, 1100);
  const blanc = new THREE.Color('#fff');

  // ---- décors
  const decors = {}; for (const [id, l] of Object.entries(M.DECORS)) decors[id] = l.map(o => { const g = M.fond(o.f); return { ...o, a: g.mat && lot(g.mat, M.MAT, 70), b: g.lum && lot(g.lum, M.LUM, 70, false) }; });

  // ---- le train
  const loco = M.locomotive(), boiteBois = M.charbon(), meme = M.meme(); scene.add(loco, boiteBois, meme.groupe); meme.groupe.scale.setScalar(1.12);
  const roues = []; const metRoues = (g, zs, r) => { for (const z of zs) for (const s of [-1, 1]) { const w = M.roue(r); w.position.set(s * 0.78, r, z); g.add(w); roues.push([w, r]); } };
  metRoues(loco, [-1.55, -0.35, 0.95], 0.52); metRoues(boiteBois, [-1, 1], 0.4);
  const phare = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: '#ff5a4a', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); phare.scale.setScalar(3.2); phare.position.set(0, 1.55, -2.95); loco.add(phare);
  function halo() { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.3, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(k); }
  // une pancarte de bois peinte avec un texte
  const GENRE = { bois: ['#1c4a38', '#fff1d2', '#f2b430'], argent: ['#33456e', '#ffffff', '#dfe8fa'], or: ['#7d0f22', '#fff3b0', '#ffc83d'], neige: ['#fffaf0', '#1c4a38', '#d3222f'], un: ['#1f63c9', '#ffffff', '#ffffff'], deux: ['#e07a14', '#ffffff', '#ffffff'], piege: ['#b3122a', '#ffffff', '#ffd23f'], ouf: ['#12824f', '#ffffff', '#fff1d2'], monde: ['#5c351f', '#fff1d2', '#f2b430'] };
  function peins(k, texte, genre) {
    const x = k.getContext('2d'), W = k.width, H = k.height, [f, t, b] = GENRE[genre], e = H * 0.07; x.clearRect(0, 0, W, H); x.fillStyle = b; x.beginPath(); x.roundRect(1, 1, W - 2, H - 2, H * 0.2); x.fill(); x.fillStyle = f; x.beginPath(); x.roundRect(e, e, W - 2 * e, H - 2 * e, H * 0.15); x.fill();
    let s = H * 0.56; const police = () => { x.font = `${s}px "Alfa Slab One", "Apple Color Emoji", "Noto Color Emoji", Georgia, serif`; }; police(); while (x.measureText(texte).width > W * 0.88 && s > 12) { s *= 0.94; police(); }
    x.fillStyle = t; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texte, W / 2, H * 0.53);
  }
  function pancarte(l, h, W = 512) { const k = document.createElement('canvas'); k.width = W; k.height = Math.round(W * h / l); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, toneMapped: false })); const dos = new THREE.Mesh(m.geometry, m.material); dos.rotation.y = Math.PI; dos.position.z = -0.02; m.add(dos); m.ecris = (x, g) => { const c = x + g; if (m.cle !== c) { m.cle = c; peins(k, x, g); t.needsUpdate = true; } }; return m; }
  const wagons = [...Array(10)].map(() => { const g = new THREE.Group(), v = {}; for (const k of ['bois', 'argent', 'or']) g.add(v[k] = M.wagon(k)); const zs = [-1, 1]; metRoues(g, zs, 0.4);
    const haut = pancarte(3, 0.86), g1 = pancarte(3, 0.7), g2 = pancarte(3, 0.7); haut.position.set(0, 3, 1.2); haut.rotation.x = -0.42; g1.position.set(-1.02, 1.55, 0); g1.rotation.y = -Math.PI / 2; g2.position.set(1.02, 1.55, 0); g2.rotation.y = Math.PI / 2; g.add(haut, g1, g2); g.visible = false; scene.add(g); return { g, v, noms: [haut, g1, g2] }; });
  const toits = [...Array(6)].map(() => { const g = new THREE.Group(), b = M.bonhomme(), n = pancarte(2.4, 0.56); n.position.y = 2.45; g.add(b, n); g.visible = false; g.scale.setScalar(0.85); scene.add(g); return { g, b, n }; });
  const lutins = [M.lutin(), M.lutin()]; const fin = M.barriere(), raton = M.raton(); scene.add(...lutins, fin, raton); raton.scale.setScalar(1.6);
  const outardes = [...Array(7)].map((_, i) => { const o = M.outarde(); o.groupe.scale.setScalar(1.35); scene.add(o.groupe); return { ...o, rang: Math.ceil(i / 2), cote: i % 2 ? -1 : 1 }; });
  const voies = [1, 2].map(n => { const g = new THREE.Group(), s = pancarte(4.6, 2.3); const pied = M.objet([M.p('boite', '#6b3f2a', [0, -8, -0.15], [0.35, 16, 0.35])]); s.position.y = 1.2; g.add(s, pied); scene.add(g); return { g, s, n }; });
  const portes = [0, 1].map(() => { const g = new THREE.Group(), s = pancarte(9.4, 1.9, 1024), f = pancarte(9.4, 1.9, 1024); g.add(M.objet([...[-1, 1].flatMap(c => [M.p('cyl', '#6b3f2a', [c * 5, -4, 0], [0.8, 26, 0.8]), M.p('boule', '#ffd27a', [c * 5, 9.4, 0], 1.3, [0, 0, 0], 2.4)]), M.p('boite', '#6b3f2a', [0, 8.4, 0], [11.4, 0.5, 0.6]), M.p('boite', '#6b3f2a', [0, 5.9, 0], [10.6, 0.35, 0.4])])); s.position.set(0, 7.1, 0.35); f.position.set(0, 7.1, -0.35); f.rotation.y = Math.PI; g.add(s, f); g.ecris = (a, b) => { s.ecris(a, b); f.ecris(a, b); }; scene.add(g); return g; });

  // ---- particules : vapeur, étincelles, confettis, neige qui revole
  const grains = [], lotGrains = lot(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: 0.12 }), 420, false), lotLum = lot(new THREE.SphereGeometry(0.5, 6, 5), brille, 300, false);
  const grain = o => { if (grains.length < 640) grains.push({ g: 0, frein: 0.6, vie: 1, taille: 0.4, grossit: 0, lum: false, ...o, age: 0 }); };
  const coeurF = new THREE.Shape(); coeurF.moveTo(0, -0.5); coeurF.bezierCurveTo(-0.9, 0.1, -0.5, 0.72, 0, 0.32); coeurF.bezierCurveTo(0.5, 0.72, 0.9, 0.1, 0, -0.5);
  const lotCoeurs = lot(new THREE.ExtrudeGeometry(coeurF, { depth: 0.16, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 8 }), new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: '#701020', emissiveIntensity: 0.5 }), 60, false), coeurs = [];
  const NM = 420, meteoG = new THREE.BufferGeometry(), mp = new Float32Array(NM * 3); for (let i = 0; i < NM; i++) { mp[i * 3] = (hasard(i) - 0.5) * 80; mp[i * 3 + 1] = hasard(i + 999) * 50 - 18; mp[i * 3 + 2] = -hasard(i + 1999) * 110 + 25; } meteoG.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const meteo = new THREE.Points(meteoG, new THREE.PointsMaterial({ size: 0.42, map: halo(), transparent: true, depthWrite: false })); meteo.frustumCulled = false; scene.add(meteo);

  // ---- image finale
  let composeur = null, bloom, rs = null, dpr = 1, niveau = qualite;
  let large = false; const voit = () => cam.setViewOffset(rs[0], rs[1], large ? -rs[0] * 0.2 : 0, large ? -rs[1] * 0.06 : rs[1] / rs[0] > 1.95 ? -rs[1] * 0.13 : -rs[1] * 0.17, rs[0], rs[1]);
  function taille(w, h, r) {
    if (!w || !h) return; large = w > h; rs = [w, h, r]; dpr = mobile ? Math.min(r, [1, 1.35, 1.8][niveau]) : niveau >= 2 ? Math.min(r, 2) : niveau === 1 ? 1.25 : 1; if (mobile && rendu.shadowMap.enabled !== niveau > 0) { rendu.shadowMap.enabled = niveau > 0; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } rendu.setPixelRatio(dpr); rendu.setSize(w, h, false); cam.aspect = w / h; voit();
    if (niveau >= 1 && !mobile) { if (!composeur) { composeur = new EffectComposer(rendu, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: niveau >= 2 ? 4 : 0 })); composeur.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.55, 0.5, 1.15); composeur.addPass(bloom); composeur.addPass(new OutputPass()); } composeur.setPixelRatio(dpr); composeur.setSize(w, h); } else composeur = null;
  }

  // ---- position d'un point de la voie, dans l'image (le train est toujours à z = 0)
  let D = 0, F = null; const voieDe = s => (F && F.choix ? F.choix : 0);
  const point = (s, voie, o = V()) => o.set(pisteX(s) + (F ? ecart(s, F.debut, voie ?? voieDe(s)) : 0), pisteY(s), D - s);
  const a1 = V(), a2 = V();
  function pose(g, s, voie, h = 0.28) { point(s - 0.6, voie, a1); point(s + 0.6, voie, a2); g.position.copy(a1).add(a2).multiplyScalar(0.5); g.position.y += h; const dx = a2.x - a1.x, dy = a2.y - a1.y, dz = a2.z - a1.z; g.rotation.set(Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), 0, 'YXZ'); }

  const vue = { x: 0, t: 0, plan: 'poursuite', choisi: 0, pos: V(), cible: V(), neuf: true, force: '' }, horloge = { t: 0 }; let roueA = 0, lutinT = 0, chuteT = 0, bout = 0, reculRaton = 0, secousse = 0, tete = 0, salue = 0, feu = 0, dernierPouf = 0;
  const finSol = V(); const CYCLE = ['poursuite', 'meme', 'poursuite2', 'cote', 'poursuite', 'haut'];

  function dessine(e, dt) {
    horloge.t += dt; const t = horloge.t; D = e.d; F = e.fourche; for (const m of tous) m.count = 0;
    const s0 = D, infini = e.sirop > 0 || e.aurore > 0, finVraie = D + (e.chute ? 0 : e.rails); bout += (Math.min(finVraie, D + PORTEE) - bout) * (1 - Math.exp(-dt * 7)); if (Math.abs(finVraie - bout) > 60 || vue.neuf) bout = Math.min(finVraie, D + PORTEE); const visible = infini ? Math.max(bout, D + Math.min(120, PORTEE)) : bout;
    // ambiance
    const [pa, pb, pt] = melange(D + 8), U = ciel.material.uniforms, c = (k, o) => o.copy(pa[k]).lerp(pb[k], pt), n = k => mix(pa[k], pb[k], pt);
    c('haut', U.haut.value); c('bas', U.bas.value); U.etoiles.value = Math.max(n('etoiles'), e.aurore ? 1 : 0); U.boreale.value += (Math.max(n('boreale'), e.aurore ? 1.6 : 0) - U.boreale.value) * Math.min(1, dt * 2); U.t.value = t;
    if (e.aurore) { U.haut.value.lerp(col.set('#050a30'), 0.7); U.bas.value.lerp(col.set('#2f7fd6'), 0.5); }
    c('brume', scene.fog.color); if (e.aurore) scene.fog.color.lerp(col.set('#27539f'), 0.5); c('soleil', soleil.color); soleil.intensity = n('force'); c('ambiant', hemi.color); c('sol2', hemi.groundColor); hemi.intensity = 1.35;
    refaitSol(D);
    const bois = c('bois', new THREE.Color()), boisF = bois.clone().multiplyScalar(0.72), acier = new THREE.Color('#c9d1e2');
    // voie : traverses, rails et chevalets
    const morceau = (s, voie) => {
      const arrive = infini ? 0 : borne((s - (visible - 7)) / 7, 0, 1), h = arrive * arrive * 5; point(s, voie, a1); point(s + 1.5, voie, a2); const dx = a2.x - a1.x, dy = a2.y - a1.y, dz = a2.z - a1.z, L = Math.hypot(dx, dy, dz) + 0.06, ry = Math.atan2(-dx, -dz), rx = Math.atan2(dy, Math.hypot(dx, dz));
      T.rotation.set(rx, ry + arrive * 0.8, arrive * (hasard(Math.round(s)) - 0.5) * 2, 'YXZ'); T.position.set(a1.x, a1.y + h, a1.z); T.scale.set(2.9, 0.2, 0.52); ajoute(traverses, Math.round(s / 1.5) % 2 ? bois : boisF);
      T.rotation.set(rx, ry, 0, 'YXZ'); const cx = Math.cos(ry), sx = -Math.sin(ry);
      for (const k of [-0.78, 0.78]) { T.position.set((a1.x + a2.x) / 2 + cx * k, (a1.y + a2.y) / 2 + 0.2 + h, (a1.z + a2.z) / 2 + sx * k); T.scale.set(0.17, 0.17, L); if (e.aurore) ajoute(railsLum, col.setHSL((s * 0.02 + t * 0.35) % 1, 0.9, 0.55).multiplyScalar(2)); else if (e.sirop) ajoute(railsLum, col.set('#ffab1f').multiplyScalar(1.6 + 0.6 * Math.sin(s * 0.5 - t * 8))); else ajoute(rails, acier); }
    };
    const barre = (x1, y1, x2, y2, z, e1, cc) => { const l = Math.hypot(x2 - x1, y2 - y1); T.position.set((x1 + x2) / 2, (y1 + y2) / 2, z); T.rotation.set(0, 0, Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2); T.scale.set(e1, l, e1); ajoute(poutres, cc); };
    const barreZ = (p1, p2, ep, cc) => { const v = a2.copy(p2).sub(p1); T.position.copy(p1).addScaledVector(v, 0.5); T.quaternion.setFromUnitVectors(V(0, 1, 0), v.clone().normalize()); T.scale.set(ep, v.length(), ep); ajoute(poutres, cc); };
    const chevalet = (s, voie) => {
      if (!infini && s > visible - 5) return; point(s, voie, a1); const x = a1.x, y = a1.y - 0.1, z = a1.z, b = solY(x, s) - 0.5, H = y - b; T.rotation.set(0, 0, 0);
      T.position.set(x, y - 0.12, z); T.scale.set(3.2, 0.4, 0.4); ajoute(poutres, bois);
      const l = v => 1.15 + (v / 20) * 2.6; for (const k of [-1, 1]) barre(x + k * 1.15, y, x + k * l(H), b, z, 0.34, bois);
      const N = Math.max(2, Math.round(H / 5)); for (let i = 0; i < N; i++) { const h1 = H * i / N, h2 = H * (i + 1) / N, k = i % 2 ? 1 : -1; barre(x + k * l(h1), y - h1, x - k * l(h2), y - h2, z, 0.18, boisF); barre(x - l(h2), y - h2, x + l(h2), y - h2, z, 0.2, boisF); }
      if (infini || s + 7.5 <= visible - 5) for (const k of [-1, 1]) { point(s + 7.5, voie, a2); const bas = V(a2.x + k * 1.6, a2.y - 5.2, a2.z); barreZ(V(x + k * 1.2, y - 0.5, z), bas, 0.17, boisF); }
    };
    const fend = s => F && s > F.debut && s < F.debut + LONGUEUR_FOURCHE;
    for (let s = Math.ceil((D - 46) / 1.5) * 1.5; s < visible; s += 1.5) { if (fend(s)) { morceau(s, 1); morceau(s, 2); } else morceau(s, 0); }
    for (let s = Math.ceil((D - 45) / 7.5) * 7.5; s < visible; s += 7.5) { if (fend(s)) { chevalet(s, 1); chevalet(s, 2); } else chevalet(s, 0); }

    // décors posés au hasard, mais toujours les mêmes au même endroit
    const PAS = 30; for (let k = Math.floor((D - 45) / PAS); k < (D + PORTEE + 40) / PAS; k++) { if (k < -2) continue; const l = decors[mondeA(Math.max(0, k * PAS)).id]; l.forEach((o, j) => { for (let i = 0; i < o.n; i++) { const g = k * 97 + j * 13 + i * 5.3; if (i + 1 > o.n && hasard(g) > o.n % 1) continue;
      const s = (k + hasard(g + 1)) * PAS, cote = hasard(g + 2) < 0.5 ? -1 : 1, lat = o.pres + hasard(g + 3) ** 1.4 * (o.loin - o.pres), x = pisteX(s) + cote * lat, z = D - s; if (z > 40 || z < -PORTEE - 40) continue; if (F && lat < 20 && s > F.debut - 5 && s < F.debut + LONGUEUR_FOURCHE + 5 && !o.vol) continue;
      const ech = (o.k || 1) * (0.75 + hasard(g + 4) * 0.55), y = o.vol ? o.vol - 14 + hasard(g + 5) * o.vol + Math.sin(t * 0.7 + g) * 0.8 : solY(x, s) - 0.4; T.position.set(x + (o.nage ? Math.sin(t * 0.5 + g) * 4 : 0), y, z); T.rotation.set(0, o.nage ? Math.cos(t * 0.5 + g) > 0 ? -1.4 : 1.4 : hasard(g + 6) * 6.28, 0); T.scale.setScalar(ech); if (o.a) ajoute(o.a); if (o.b) ajoute(o.b); } }); }

    // portes des mondes, panneaux de l'aiguillage
    portes.forEach((g, i) => { const m = noMonde(D + 20) + i, s = m * LONGUEUR_MONDE; g.visible = m > 0 && Math.abs(s - D) < 190; if (!g.visible) return; pose(g, s, 0, 0); g.rotation.x = 0; g.ecris(MONDES[m % MONDES.length].nom.toUpperCase(), 'monde'); });
    voies.forEach(({ g, s, n: no }) => { g.visible = !!F && F.debut - D < 190 && F.debut - D > -40; if (!g.visible) return; const ss = F.debut + 21; point(ss, no, a1); g.position.set(a1.x + (no === 1 ? -4.4 : 4.4), a1.y + 4.2, a1.z); g.lookAt(cam.position.x, g.position.y, cam.position.z); const pige = F.piege; s.ecris(!pige ? `VOIE ${no}` : pige === no ? 'PIÈGE !' : 'SAFE !', !pige ? (no === 1 ? 'un' : 'deux') : pige === no ? 'piege' : 'ouf'); const k = pige && F.choix === no ? 1.25 + 0.08 * Math.sin(t * 9) : F.choix && F.choix !== no ? 0.75 : 1.05; g.scale.setScalar(k); });

    // le train
    const rebond = e.danse || e.party ? Math.abs(Math.sin(t * 8.6)) : 0, v = e.chute ? 7 : e.v; roueA -= v * dt; for (const [w, r] of roues) w.rotation.x = roueA / r;
    if (e.chute) chuteT += dt; else chuteT = 0;
    const queue = [[loco, 0], [boiteBois, 4.35]]; e.wagons.forEach((w, i) => { const o = wagons[i]; if (!o) return; queue.push([o.g, 8 + i * 3.85]); for (const k in o.v) o.v[k].visible = k === w.genre; o.noms.forEach(x => x.ecris(w.nom, w.genre)); }); wagons.forEach((o, i) => { o.g.visible = i < e.wagons.length; });
    queue.forEach(([g, recul], i) => {
      let s = s0 - recul, bas = 0, pique = 0;
      if (e.chute) { s += 7 * Math.min(chuteT, 5); const apres = (s - s0) / 7; if (apres > 0) { bas = 6.5 * apres * apres; pique = Math.min(1.35, apres * 0.95); s = s0 + 7 * apres * 0.8; } }
      pose(g, s); if (!e.chute) g.position.y += Math.sin(t * 13 + i) * 0.012 * Math.min(v, 9) + (rebond && Math.abs(Math.sin(t * 8.6 - i * 0.55)) * 0.55);
      if (bas) { const y = g.position.y - bas, b = solY(g.position.x, s) + 0.6; if (y < b) { if (!g.dedans) { g.dedans = true; secousse = 1; for (let k = 0; k < 26; k++) grain({ p: V(g.position.x, b, g.position.z), v: V((Math.random() - 0.5) * 13, 4 + Math.random() * 11, (Math.random() - 0.5) * 13), g: 14, taille: 0.7 + Math.random(), vie: 1.6, c: pa.sol }); } g.position.y = b; } else g.position.y = y; g.rotation.x = -pique; g.rotation.z += (i % 2 ? 1 : -1) * Math.min(0.5, bas * 0.03); } else g.dedans = false;
      if (e.danse || e.party) g.rotation.z += Math.sin(t * 8.6 - i * 0.55) * 0.09;
    });
    // Mémé
    meme.groupe.position.set(0, 0.95, 0.55).applyQuaternion(boiteBois.quaternion).add(boiteBois.position); meme.groupe.quaternion.copy(boiteBois.quaternion);
    const local = boiteBois.worldToLocal(cam.position.clone()), angle = Math.atan2(local.x, local.z), peur = e.rails < 15 && !infini && !e.chute; tete += (borne(angle, -2.2, 2.2) - tete) * Math.min(1, dt * 5); salue = Math.max(0, salue - dt);
    meme.groupe.rotateY(tete * 0.75 + (rebond ? Math.sin(t * 4.3) * 0.6 : 0)); meme.tete.rotation.set(Math.sin(t * 2.1) * 0.05 - (peur ? 0.12 : 0), tete * 0.25 + Math.sin(t * 0.9) * 0.14, Math.sin(t * 1.7) * 0.06 + (rebond ? Math.sin(t * 8.6) * 0.22 : 0));
    meme.groupe.position.y += rebond * 0.3; const haut = peur || e.chute || salue; meme.gauche.rotation.set(0, 0, rebond ? -1.9 + Math.sin(t * 8.6) * 0.8 : haut && !salue ? -2.6 + Math.sin(t * 22) * 0.3 : -0.45 + Math.sin(t * 2) * 0.08); meme.droite.rotation.set(0, 0, rebond ? 1.9 + Math.sin(t * 8.6) * 0.8 : haut ? 2.5 + Math.sin(t * (salue ? 11 : 22)) * 0.4 : 0.45 - Math.sin(t * 2) * 0.08);
    // bonshommes de neige sur les toits
    toits.forEach((o, i) => { const x = e.toits[i]; o.g.visible = !!x && !e.chute; if (!x) return; const n = e.wagons.length; if (n ? i >= n : i > 0) { o.g.visible = false; return; } const surW = n ? wagons[i] : null, h = surW ? surW.g : loco; o.g.position.set(0, surW ? 2.35 : 3.22, surW ? -0.6 : 1.3).applyQuaternion(h.quaternion).add(h.position); o.g.rotation.set(0, Math.atan2(cam.position.x - o.g.position.x, cam.position.z - o.g.position.z), Math.sin(t * 3 + i) * 0.07); o.b.scale.y = 1 + Math.sin(t * 6 + i) * 0.04; o.n.ecris(x.nom, 'neige'); });

    // le bout des rails : barrière et lutins qui posent la voie
    const montre = !infini && !e.chute && visible - D > 3 && e.rails < 172; fin.visible = montre; if (montre) { pose(fin, visible - 1.2, undefined, 0.2); }
    lutinT = Math.max(0, lutinT - dt); lutins.forEach((l, i) => { l.visible = montre; if (!montre) return; pose(l, visible - 8 - i * 1.2, undefined, 0.2 + (lutinT ? Math.abs(Math.sin(t * 16 + i * 1.5)) * 0.7 : 0)); l.translateX(i ? 1.05 : -1.05); l.rotateY(i ? 2.6 : 0.5); l.rotation.z += lutinT ? Math.sin(t * 16 + i) * 0.3 : Math.sin(t * 2 + i) * 0.05; });
    // le raton
    reculRaton += ((e.raton.reste ? 1 : 0) - reculRaton) * Math.min(1, dt * 3); raton.visible = reculRaton > 0.02 && !e.chute; if (raton.visible) { pose(raton, Math.min(D + 9, Math.max(D + 6.5, visible - 4)), undefined, 0.3 + Math.abs(Math.sin(t * 7)) * 0.4 + (1 - reculRaton) * (e.raton.reste ? 9 : 14)); raton.rotateY(Math.sin(t * 5) * 0.35 + (1 - reculRaton) * 9); }
    // les outardes
    feu += ((e.aurore ? 1 : 0) - feu) * Math.min(1, dt * 1.6); outardes.forEach((o, i) => { o.groupe.visible = feu > 0.03; if (!o.groupe.visible) return; point(D + 11 - o.rang * 1.9, undefined, a1); o.groupe.position.set(a1.x + o.cote * o.rang * 1.9 * (i ? 1 : 0), a1.y + 3.6 + Math.sin(t * 3 + i) * 0.3 + (1 - feu) * 14, a1.z - (1 - feu) * 16); point(D + 14, undefined, a2); o.groupe.rotation.set(0.05, Math.atan2(-(a2.x - a1.x), -(a2.z - a1.z)) * 0.5, 0); const b = Math.sin(t * 12 + i) * 0.7; o.ailes[0].rotation.z = b; o.ailes[1].rotation.z = -b; });

    // vapeur, étincelles, feux d'artifice
    dernierPouf -= dt * (1.5 + v * 0.9); if (dernierPouf < 0 && !e.chute) { dernierPouf = 1.6; const o = loco.localToWorld(V(0, 3.75, -1.55)); grain({ p: o, v: V((Math.random() - 0.5) * 0.8, 3.2, v * 0.75), taille: 0.45, grossit: 0.75, vie: 1.25, c: blanc }); }
    if ((e.accelere || e.freine) && !e.chute) for (let i = 0; i < 2; i++) { const o = loco.localToWorld(V(Math.random() < 0.5 ? -0.8 : 0.8, 0.15, 1)); grain({ p: o, v: V((Math.random() - 0.5) * 4, 1 + Math.random() * 3, v * 0.8 + 3 * Math.random()), g: 9, taille: 0.13 + Math.random() * 0.1, vie: 0.5, lum: true, c: new THREE.Color(e.freine ? '#8fe8ff' : '#ffb02e').multiplyScalar(3) }); }
    if (e.party && Math.random() < dt * 2.2) artifice();
    const defile = e.chute ? 0 : v * dt; let ecritC = 0;
    for (let i = grains.length - 1; i >= 0; i--) { const o = grains[i]; o.age += dt; if (o.age > o.vie) { grains[i] = grains[grains.length - 1]; grains.pop(); continue; } o.v.y -= o.g * dt; o.v.multiplyScalar(1 - Math.min(0.9, o.frein * dt)); o.p.addScaledVector(o.v, dt); if (!o.fixe) o.p.z += defile * 0.35; const k = o.age / o.vie; T.position.copy(o.p); T.rotation.set(0, 0, 0); T.scale.setScalar(Math.max(0.001, (o.taille + o.grossit * k) * (k > 0.6 ? (1 - k) / 0.4 : 1))); ajoute(o.lum ? lotLum : lotGrains, o.c); }
    for (let i = coeurs.length - 1; i >= 0; i--) { const o = coeurs[i]; o.age += dt; if (o.age > 1.5) { coeurs.splice(i, 1); continue; } const k = o.age / 1.5; point(D + 1 + k * Math.min(22, visible - D), undefined, a1); T.position.set(a1.x + o.x * (1 - k * 0.6), a1.y + 1.5 + Math.sin(k * Math.PI) * 4.4 + o.y, a1.z); T.rotation.set(0, t * 2.4 + o.x, o.x * 0.12); T.scale.setScalar(0.5 * Math.sin(Math.min(1, k * 5) * 1.57) * (1 - k * k * 0.6)); ajoute(lotCoeurs, o.c); }
    const chuteM = pa.monte ? -3 : 4; for (let i = 0; i < NM; i++) { let y = mp[i * 3 + 1] - chuteM * dt * (0.6 + hasard(i) * 0.8), z = mp[i * 3 + 2] + defile, x = mp[i * 3] + Math.sin(t + i) * dt * 0.8; if (y < -18) y += 50; if (y > 32) y -= 50; if (z > 25) z -= 110; mp[i * 3] = x; mp[i * 3 + 1] = y; mp[i * 3 + 2] = z; } meteoG.attributes.position.needsUpdate = true; meteo.position.x = pisteX(D); c('meteo', meteo.material.color);

    filme(e, dt, visible, peur);
    soleil.position.set(pisteX(D) + 24, 40, 16); soleil.target.position.set(pisteX(D + 8), 0, -8); ciel.position.copy(cam.position);
    for (const m of tous) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.visible = m.count > 0; }
    if (composeur) composeur.render(dt); else rendu.render(scene, cam);
  }

  // ---- la caméra change de plan toute seule, et suit l'action quand il se passe quelque chose
  function filme(e, dt, visible, peur) {
    vue.t += dt; if (vue.t > 13) { vue.t = 0; vue.choisi = (vue.choisi + 1) % CYCLE.length; }
    let plan = CYCLE[vue.choisi]; const versF = F ? F.debut - D : 999;
    if (peur) plan = 'bout'; if (versF < 62 && versF > -34) plan = 'fourche'; if (e.raton.reste) plan = 'raton'; if (e.aurore && plan === 'cote') plan = 'poursuite'; if (vue.force) plan = vue.force; if (e.chute) plan = 'chute';
    const change = plan !== vue.plan; vue.plan = plan; const at = (s, x, y) => { point(s, undefined, a1); return V(a1.x + x, a1.y + y, a1.z); };
    let P, C, fov = 50;
    if (plan === 'poursuite') { P = at(D - 18, 6.6, 9.4); C = at(D + 4, -0.8, 1.2); }
    else if (plan === 'poursuite2') { P = at(D - 16.5, -7.2, 8.2); C = at(D + 5, 0.8, 1.4); }
    else if (plan === 'meme') { P = at(D - 13.6, 4.4, 6.6); C = at(D - 2, -0.2, 2); fov = 44; }
    else if (plan === 'cote') { P = at(D + 9, 13, 5.4); C = at(D - 5.5, -1, 1.5); }
    else if (plan === 'haut') { P = at(D - 13, 9.5, 13); C = at(D + 9, -1, -1); }
    else if (plan === 'fourche') { P = at(D - 15, 3, 8.4); point(D + borne(versF + 14, 12, 34), undefined, a1); C = V(a1.x, a1.y + 2.4, a1.z); fov = 58; }
    else if (plan === 'raton') { P = at(D - 12, 6.6, 7.4); C = at(D + 9, -0.4, 2.2); fov = 50; }
    else if (plan === 'bout') { P = at(D - 13, 8.6, 7.6); C = at(D + Math.min(8, visible - D) * 0.6, 0.6, 1); fov = 54; }
    else { P = V(pisteX(D) + 17, pisteY(D) + 5, -13); C = loco.position.clone().lerp(boiteBois.position, 0.5); fov = 56; }
    if (e.accelere) fov += 7; if (e.aurore) fov += 8; if (cam.aspect < 0.55) fov = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 0.5625 / cam.aspect) * 180 / Math.PI;
    const min = solY(P.x, D - P.z) + 2.5; if (P.y < min) P.y = min;
    const k = vue.neuf || (change && (plan === 'chute')) ? 1 : 1 - Math.exp(-dt * (change ? 0 : 3.2)); vue.pos.lerp(P, k); vue.cible.lerp(C, vue.neuf ? 1 : 1 - Math.exp(-dt * 3.6)); if (change && Math.abs(P.z - vue.pos.z) > 14) { vue.pos.copy(P); vue.cible.copy(C); } vue.neuf = false;
    secousse = Math.max(0, secousse - dt * 1.6); cam.position.copy(vue.pos); if (secousse) cam.position.add(V((Math.random() - 0.5) * secousse, (Math.random() - 0.5) * secousse, 0)); cam.lookAt(vue.cible); cam.fov += (fov - cam.fov) * (dt > 0.5 ? 1 : Math.min(1, dt * 3)); cam.updateProjectionMatrix();
  }
  function artifice() { const o = V(pisteX(D) + (Math.random() - 0.5) * 34, 9 + Math.random() * 14, -16 - Math.random() * 30), c = new THREE.Color().setHSL(Math.random(), 1, 0.6).multiplyScalar(2.6); for (let i = 0; i < 34; i++) { const a = Math.random() * 6.28, b = Math.acos(Math.random() * 2 - 1), r = 9 + Math.random() * 3; grain({ p: o.clone(), v: V(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r), g: 4, frein: 1.4, taille: 0.42, vie: 1.5, lum: true, c }); } }
  const ROUGES = ['#ff3355', '#ff7aa0', '#ffffff', '#ffc83d'].map(x => new THREE.Color(x));
  return {
    dessine, taille, vue, rendu, scene, cam, artifice, baisse() { if (niveau > 0) { niveau--; if (bloom && niveau === 0) composeur = null; taille(...rs); } return niveau; },
    coeur(n) { for (let i = 0; i < Math.min(8, Math.ceil(n / 2)) && coeurs.length < 60; i++) coeurs.push({ x: (Math.random() - 0.5) * 7, y: Math.random() * 1.4, c: ROUGES[Math.floor(Math.random() * 4)], age: -Math.random() * 0.3 }); lutinT = 0.7; },
    siffle() { salue = 1.8; const o = loco.localToWorld(V(0, 3.8, -1.5)); for (let i = 0; i < 14; i++) grain({ p: o.clone(), v: V((Math.random() - 0.5) * 4, 4 + Math.random() * 5, Math.random() * 4), taille: 0.5, grossit: 1.6, vie: 1.3, c: blanc }); },
    confettis() { for (let i = 0; i < 60; i++) grain({ p: boiteBois.localToWorld(V(0, 3, 0)), v: V((Math.random() - 0.5) * 12, 5 + Math.random() * 8, (Math.random() - 0.5) * 12), g: 9, frein: 1.2, taille: 0.26, vie: 1.8, c: new THREE.Color().setHSL(Math.random(), 0.9, 0.6) }); },
    secoue(v = 0.7) { secousse = v; },
    ecranDe(quoi) { const v = quoi === 'meme' ? meme.groupe.localToWorld(V(0, 2.9, 0)) : fin.localToWorld(V(0, 2.7, 0)); v.project(cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, vu: v.z < 1 && (quoi === 'meme' || fin.visible) }; }
  };
}
