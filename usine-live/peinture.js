/* Le mini Paint : mêmes dessins dans le casque, à l'écran du live et chez le collègue. */
(function () {
  const N = 768, ETAMPES = ['❤️', '⭐', '⚜️', '🍁', '❄️', '🔥', '👑', '🦫', '🦌', '🍟', '🏒', '⛄', '😂', '😎', '🎁', '💀'];
  const PALETTE = ['#111318', '#ffffff', '#e8384f', '#f08a24', '#ffd23f', '#25a55f', '#17b1c4', '#2f7de1', '#1b2f8f', '#8a4be0', '#ff6fb5', '#8a5230', '#f2b48c', '#9aa3b5'];
  const TISSUS = ['#ffffff', '#1c1f2b', '#d42a35', '#1f5fd0', '#ffc9dd', '#25a55f', '#ffd23f', '#8d95a8'];
  const TAILLES = [0.01, 0.024, 0.055];
  const NIVEAUX = [
    { nom: 'Dessin d’enfant', min: 0, outils: ['cire', 'gomme'] },
    { nom: 'Bande dessinée', min: 10, outils: ['trait', 'pixel', 'remplir', 'etampe', 'texte', 'pochoir', 'cire', 'gomme'] },
    { nom: 'Peinture', min: 100, outils: ['aqua', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'pochoir', 'cire', 'gomme'] },
    { nom: 'Réaliste', min: 500, outils: ['aero', 'doigt', 'aqua', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'pochoir', 'cire', 'gomme'] },
    { nom: 'Chef-d’œuvre', min: 1000, outils: ['or', 'aero', 'doigt', 'aqua', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'pochoir', 'cire', 'gomme'] }];
  const NOMS = { cire: 'Crayon de cire', trait: 'Feutre', pixel: 'Pixels', aqua: 'Pinceau', aero: 'Aérographe', doigt: 'Estomper', or: 'Feuille d’or', remplir: 'Remplir', etampe: 'Étampe', texte: 'Écrire', pochoir: 'Pochoir', gomme: 'Effacer' };
  // pochoirs : formes découpées dans un carton, dessinées ici dans un carré de 100 (les trous en trop restent du carton)
  const POCHOIRS = [
    { nom: 'Cœur', d: 'M50 90C20 66 6 50 6 32C6 16 18 8 29 8C39 8 46 13 50 22C54 13 61 8 71 8C82 8 94 16 94 32C94 50 80 66 50 90Z' },
    { nom: 'Étoile', d: 'M50 4L62 36L96 38L69 59L79 93L50 73L21 93L31 59L4 38L38 36Z' },
    { nom: 'Flocon', d: [0, 60, 120, 180, 240, 300].map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), q = (x, y) => `${(50 + x * c - y * s).toFixed(1)} ${(50 + x * s + y * c).toFixed(1)}`; return `M${q(-4, -9)}L${q(-4, -22)}L${q(-16, -31)}L${q(-12, -37)}L${q(-4, -31)}L${q(-4, -47)}L${q(4, -47)}L${q(4, -31)}L${q(12, -37)}L${q(16, -31)}L${q(4, -22)}L${q(4, -9)}Z`; }).join('') },
    { nom: 'Sapin', d: 'M50 4L70 32H61L79 56H67L88 82H56V96H44V82H12L33 56H21L39 32H30Z' },
    { nom: 'Érable', d: 'M50 3L59 20L70 14L66 37L78 26L81 34L95 31L89 45L96 50L72 68L75 77L53 73L54 97H46L47 73L25 77L28 68L4 50L11 45L5 31L19 34L22 26L34 37L30 14L41 20Z' },
    { nom: 'Fleur de lys', d: 'M50 3C60 16 65 27 62 40C60 48 57 53 56 60H61C61 46 68 34 80 34C91 34 96 43 93 52C91 58 84 60 80 56C78 53 76 53 75 57C74 60 74 61 74 60V68H58C59 80 64 86 58 97C55 92 53 90 50 90C47 90 45 92 42 97C36 86 41 80 42 68H26V60C26 61 26 60 25 57C24 53 22 53 20 56C16 60 9 58 7 52C4 43 9 34 20 34C32 34 39 46 39 60H44C43 53 40 48 38 40C35 27 40 16 50 3Z' },
    { nom: 'Couronne', d: 'M8 26L28 48L50 14L72 48L92 26L84 74H16ZM16 79H84V88H16Z' },
    { nom: 'Éclair', d: 'M62 3L16 56H44L34 97L84 40H55Z' },
    { nom: 'Castor', d: 'M25 34C18 30 19 18 28 19C33 20 35 23 36 25C42 21 58 21 64 25C65 23 67 20 72 19C81 18 82 30 75 34C80 44 80 54 74 62C86 66 88 80 82 92H18C12 80 14 66 26 62C20 54 20 44 25 34ZM36 41A5 5 0 1 0 46 41A5 5 0 1 0 36 41ZM54 41A5 5 0 1 0 64 41A5 5 0 1 0 54 41ZM43 51H57L50 57ZM42 62H49V75H42ZM51 62H58V75H51Z' },
    { nom: 'Orignal', d: 'M41 38C30 38 22 34 18 28C12 30 5 26 4 14L11 20L12 6L19 18L24 5L28 19L35 9L36 24C38 29 42 31 46 31H54C58 31 62 29 64 24L65 9L72 19L76 5L81 18L88 6L89 20L96 14C95 26 88 30 82 28C78 34 70 38 59 38L74 40L62 49C63 62 67 72 66 83C65 93 58 97 50 97C42 97 35 93 34 83C33 72 37 62 38 49L26 40ZM41 50A3.5 3.5 0 1 0 48 50A3.5 3.5 0 1 0 41 50ZM52 50A3.5 3.5 0 1 0 59 50A3.5 3.5 0 1 0 52 50ZM41 84A3 4 0 1 0 47 84A3 4 0 1 0 41 84ZM53 84A3 4 0 1 0 59 84A3 4 0 1 0 53 84Z' },
    { nom: 'Motoneige', d: 'M6 52L10 44H40L50 50L58 34L52 26L56 22L66 32L63 46C74 47 88 54 95 64H70L74 74H88C93 74 95 71 96 68L99 72C98 78 94 81 88 81H60V75H66L62 64H54C54 76 50 81 42 81H16C6 81 3 72 6 65C8 61 11 60 14 60ZM17 66C13 66 11 74 17 74H41C47 74 47 66 41 66Z' },
    { nom: 'Montagnes', d: 'M2 88L34 26L48 52L62 32L98 88ZM34 38L26 54L32 51L36 57L42 53ZM62 44L55 55L61 53L66 58L70 56ZM74 8A9 9 0 1 0 92 8A9 9 0 1 0 74 8Z' },
    // nourriture : à partir du numéro 12
    { nom: 'Poutine', d: 'M10 56H90L79 92H21ZM22 66H78V71H22ZM20 52L13 26L22 23L30 52ZM33 52L30 13H39L42 52ZM45 52L47 24H56L54 52ZM58 52L63 11L72 13L67 52ZM70 52L79 25L88 29L80 52Z' },
    { nom: 'Pizza', d: 'M7 22C30 5 70 5 93 22L88 32C68 18 32 18 12 32ZM15 37C35 25 65 25 85 37L50 97ZM33 43A6 6 0 1 0 45 43A6 6 0 1 0 33 43ZM56 46A6 6 0 1 0 68 46A6 6 0 1 0 56 46ZM44 66A6 6 0 1 0 56 66A6 6 0 1 0 44 66Z' },
    { nom: 'Burger', d: 'M11 42C11 18 30 9 50 9C70 9 89 18 89 42ZM28 27A3 2 0 1 0 34 27A3 2 0 1 0 28 27ZM46 20A3 2 0 1 0 52 20A3 2 0 1 0 46 20ZM64 27A3 2 0 1 0 70 27A3 2 0 1 0 64 27ZM45 33A3 2 0 1 0 51 33A3 2 0 1 0 45 33ZM8 47H92V52C86 61 80 61 74 53C68 61 62 61 56 53C50 61 44 61 38 53C32 61 26 61 20 53C16 59 10 59 8 52ZM12 64H88V74H12ZM12 79H88V82C88 90 82 93 76 93H24C18 93 12 90 12 82Z' },
    { nom: 'Hot-dog', d: 'M18 31C18 24 24 21 32 21H68C76 21 82 24 82 31ZM11 35H89A9 9 0 0 1 89 53H11A9 9 0 0 1 11 35ZM14 46L24 38L34 46L44 38L54 46L64 38L74 46L84 38L86 41L74 50L64 42L54 50L44 42L34 50L24 42L16 49ZM12 57H88C91 72 83 79 72 79H28C17 79 9 72 12 57Z' },
    { nom: 'Beigne', d: 'M50 5A45 45 0 1 0 50 95A45 45 0 1 0 50 5ZM50 35A15 15 0 1 1 50 65A15 15 0 1 1 50 35ZM24 30L33 24L35 27L26 33ZM46 14L56 17L55 21L45 18ZM71 24L78 31L75 34L68 27ZM80 47L84 57L80 58L76 48ZM68 71L77 66L79 69L70 75ZM47 77L57 80L56 84L46 81ZM22 65L30 71L27 74L20 68ZM16 45L20 45L19 55L15 55Z' },
    { nom: 'Cornet', d: 'M25 47C15 47 15 35 24 34C25 15 36 4 50 4C64 4 75 15 76 34C85 35 85 47 75 47ZM28 52H72L50 97ZM36 56H41L56 81L53 86ZM59 56H64L47 86L44 81L50 71Z' },
    { nom: 'Frites', d: 'M22 48C32 58 68 58 78 48L72 96H28ZM40 70H60V76H40ZM26 45L20 17L29 15L36 49ZM39 50L37 6H46L48 51ZM51 51L53 13H62L60 50ZM64 48L70 10L79 12L74 44Z' },
    { nom: 'Petit gâteau', d: 'M23 60H77L69 95H31ZM36 65H40L43 90H39ZM48 65H52V90H48ZM60 65H64L61 90H57ZM22 56C10 55 10 41 22 40C22 30 30 26 36 27C38 19 44 17 50 17C56 17 62 19 64 27C70 26 78 30 78 40C90 41 90 55 78 56ZM43 8A7 7 0 1 0 57 8A7 7 0 1 0 43 8Z' },
    { nom: 'Café', d: 'M14 36H70V76C70 86 62 92 54 92H30C22 92 14 86 14 76ZM74 43H79C97 43 97 73 79 73H74V65H78C87 65 87 51 78 51H74ZM28 30C20 22 34 18 27 7L33 6C41 17 27 22 34 30ZM48 30C40 22 54 18 47 7L53 6C61 17 47 22 54 30ZM42 72L32 61A6 6 0 0 1 42 53A6 6 0 0 1 52 61Z' },
    { nom: 'Banane', d: 'M17 10L27 6C31 12 31 17 30 22C33 46 52 63 83 66L92 61L97 70C88 88 62 93 41 81C20 69 12 44 19 23ZM29 40C35 58 50 72 72 76L71 79C48 77 31 62 26 41Z' },
    { nom: 'Fraise', d: 'M50 97C27 83 10 57 17 42C23 31 40 32 50 37C60 32 77 31 83 42C90 57 73 83 50 97ZM50 33L27 28L39 19L32 7L46 13L51 2L55 13L69 7L62 19L74 28ZM32 50A3 4 0 1 0 38 50A3 4 0 1 0 32 50ZM47 52A3 4 0 1 0 53 52A3 4 0 1 0 47 52ZM62 50A3 4 0 1 0 68 50A3 4 0 1 0 62 50ZM39 67A3 4 0 1 0 45 67A3 4 0 1 0 39 67ZM55 67A3 4 0 1 0 61 67A3 4 0 1 0 55 67ZM47 81A3 4 0 1 0 53 81A3 4 0 1 0 47 81Z' },
    { nom: 'Crêpes au sirop', d: 'M4 86H96L88 94H12ZM17 70H83A6 6 0 0 1 83 82H17A6 6 0 0 1 17 70ZM19 54H81A6 6 0 0 1 81 66H19A6 6 0 0 1 19 54ZM17 38H83A6 6 0 0 1 83 50H17A6 6 0 0 1 17 38ZM26 34C26 27 33 25 38 26V15H62V26C67 25 74 27 74 34Z' },
    { nom: 'Sushi', d: 'M50 5A45 45 0 1 0 50 95A45 45 0 1 0 50 5ZM50 15A35 35 0 1 1 50 85A35 35 0 1 1 50 15ZM50 20A30 30 0 1 0 50 80A30 30 0 1 0 50 20ZM50 35A15 15 0 1 1 50 65A15 15 0 1 1 50 35ZM40 42L50 38L50 50L38 50ZM53 38L62 44V50H53ZM39 53H50V62L42 58ZM53 53H62L58 60L53 62Z' },
    { nom: 'Pain d’épice', d: 'M41 33A17 17 0 1 1 59 33L84 36A8.5 8.5 0 0 1 84 53H67L75 85A8.5 8.5 0 0 1 59 91L50 70L41 91A8.5 8.5 0 0 1 25 85L33 53H16A8.5 8.5 0 0 1 16 36ZM41 16A3 3 0 1 0 47 16A3 3 0 1 0 41 16ZM53 16A3 3 0 1 0 59 16A3 3 0 1 0 53 16ZM42 23H58L50 29ZM47 43A3 3 0 1 0 53 43A3 3 0 1 0 47 43ZM47 55A3 3 0 1 0 53 55A3 3 0 1 0 47 55Z' }];
  POCHOIRS.forEach(p => { p.chemin = new Path2D(p.d); });
  // deux onglets : formes (0 à 11) et nourriture (12 à 25), avec un nombre permis par niveau
  const NB_FORMES = 12, pochoirPermis = (i, real) => (i < NB_FORMES ? i < [0, 4, 8, 12, 12][real] : i - NB_FORMES < [0, 5, 10, 14, 14][real]);
  // pochoir du visage : les parties foncées de la photo deviennent des trous à peindre
  const visages = new Map();
  function pochoirVisage(i) {
    if (visages.has(i.src)) return visages.get(i.src); const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), m = Math.min(i.naturalWidth, i.naturalHeight); g.filter = 'blur(1.5px)'; g.drawImage(i, (i.naturalWidth - m) / 2, (i.naturalHeight - m) / 2, m, m, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n), s = d.data, l = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.hypot(x - 128, y - 128) < 122) { const k = (y * n + x) * 4; l.push(s[k] * 0.3 + s[k + 1] * 0.59 + s[k + 2] * 0.11); } l.sort((a, b) => a - b); const seuil = l[Math.floor(l.length * 0.45)];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4, v = s[k] * 0.3 + s[k + 1] * 0.59 + s[k + 2] * 0.11, dedans = Math.hypot(x - 128, y - 128) < 122; s[k] = s[k + 1] = s[k + 2] = 0; s[k + 3] = dedans ? Math.max(0, Math.min(255, (seuil - v) * 14 + 128)) : 0; } g.putImageData(d, 0, 0); visages.set(i.src, c); return c;
  }
  // hasard stable : le même dessin donne les mêmes grains sur tous les écrans
  const grain = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const rgba = (c, a) => `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${a})`;
  const images = new Map();
  function image(u, pret) { let i = images.get(u); if (!i) { i = new Image(); i.attente = []; i.onload = () => { i.ok = true; i.attente.splice(0).forEach(f => f()); }; i.src = u; images.set(u, i); } if (!i.ok && pret && !i.attente.includes(pret)) i.attente.push(pret); return i.ok ? i : null; }
  const toile = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  // silhouette du t-shirt, en 0-1
  function forme(g) {
    const p = (x, y) => [x * N, y * N]; g.beginPath(); g.moveTo(...p(0.36, 0.06)); g.quadraticCurveTo(...p(0.5, 0.17), ...p(0.64, 0.06)); g.lineTo(...p(0.76, 0.1)); g.quadraticCurveTo(...p(0.8, 0.115), ...p(0.825, 0.15)); g.lineTo(...p(0.975, 0.38)); g.lineTo(...p(0.85, 0.465)); g.lineTo(...p(0.775, 0.37)); g.lineTo(...p(0.78, 0.94)); g.quadraticCurveTo(...p(0.5, 0.965), ...p(0.22, 0.94)); g.lineTo(...p(0.225, 0.37)); g.lineTo(...p(0.15, 0.465)); g.lineTo(...p(0.025, 0.38)); g.lineTo(...p(0.175, 0.15)); g.quadraticCurveTo(...p(0.2, 0.115), ...p(0.24, 0.1)); g.closePath();
  }
  class Peinture {
    constructor() { this.encre = toile(); this.ge = this.g = this.encre.getContext('2d', { willReadFrequently: true }); this.poch = null; this.rendu = toile(); this.r = this.rendu.getContext('2d'); this.couleur = '#ffffff'; this.ops = []; this.sale = true; this.version = 0; this.fini = 0; this.mains = []; this.refait = () => this.tout(this.ops, this.couleur); }
    // la magie des cadeaux : 1 contour, 2 relief, 3 arc-en-ciel, 4 or ; mains = noms cousus sur l'étiquette
    finition(n = 0, mains = []) { if (n === this.fini && mains.length === this.mains.length) return; this.fini = n; this.mains = mains; this.magieT = 0; this.sale = true; }
    tout(ops, couleur) { this.ops = ops.map(o => ({ ...o, p: o.p && o.p.slice() })); this.couleur = couleur; this.poch = null; this.g = this.ge; this.g.clearRect(0, 0, N, N); for (const o of this.ops) this.dessine(o, 0); this.sale = true; }
    ajoute(o) {
      if (o.t === 'suite') { const d = this.ops[this.ops.length - 1]; if (!d?.p) return; const i = d.p.length; d.p.push(...o.p); this.dessine(d, i); }
      else { const c = { ...o, p: o.p && o.p.slice() }; this.ops.push(c); this.dessine(c, 0); }
      this.sale = true;
    }
    // Un pochoir posé : on peint sur une couche à part, et seul ce qui passe par les trous reste.
    pochoir(o) {
      this.fond(); this.poch = null; this.g = this.ge; if (!(o.i >= 0) && !o.u) return;
      const m = toile(), h = m.getContext('2d'), t = o.e * N, i = o.u && image(o.u, this.refait);
      if (o.u) { if (i) h.drawImage(pochoirVisage(i), o.x * N - t / 2, o.y * N - t / 2, t, t); } else { h.translate(o.x * N - t / 2, o.y * N - t / 2); h.scale(t / 100, t / 100); h.fill(POCHOIRS[o.i].chemin, 'evenodd'); h.setTransform(1, 0, 0, 1, 0, 0); }
      const avant = toile(); avant.getContext('2d').drawImage(this.encre, 0, 0); const c = toile(), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this.encre, 0, 0);
      const carton = toile(), k = carton.getContext('2d'), b = t * 1.22, x = o.x * N - b / 2, y = o.y * N - b / 2; k.shadowColor = 'rgba(30,15,5,.5)'; k.shadowBlur = 14; k.shadowOffsetY = 5; k.fillStyle = '#c99a5b'; k.beginPath(); k.roundRect(x, y, b, b, t * 0.05); k.fill(); k.shadowColor = 'transparent'; k.strokeStyle = 'rgba(90,55,20,.18)'; k.lineWidth = 2; for (let q = 0; q < 14; q++) { k.beginPath(); k.moveTo(x + 6, y + b * (q + 0.5) / 14); k.lineTo(x + b - 6, y + b * (q + 0.5) / 14); k.stroke(); } k.strokeStyle = '#8a5c2c'; k.lineWidth = 3; k.beginPath(); k.roundRect(x + 5, y + 5, b - 10, b - 10, t * 0.04); k.stroke(); k.globalCompositeOperation = 'destination-out'; k.drawImage(m, 0, 0);
      this.poch = { m, avant, c, carton }; this.g = g;
    }
    // met à jour l'encre : l'ancien dessin hors des trous, le nouveau dans les trous
    fond() { const p = this.poch; if (!p) return; const g = this.ge; g.save(); g.globalCompositeOperation = 'copy'; g.drawImage(p.c, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(p.m, 0, 0); const h = p.h ||= (() => { const c = toile(), q = c.getContext('2d'); q.drawImage(p.avant, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(p.m, 0, 0); return c; })(); g.globalCompositeOperation = 'lighter'; g.drawImage(h, 0, 0); g.restore(); }
    dessine(o, depuis) {
      if (o.t === 'pochoir') return this.pochoir(o);
      const g = this.g; g.save();
      if (o.t === 'pixel') { g.fillStyle = o.c; const k = Math.max(16, Math.round(1 / Math.max(0.0208, o.e))); for (let i = Math.max(0, depuis - 2); i < o.p.length; i += 2) { const x1 = o.p[i], y1 = o.p[i + 1], x0 = i ? o.p[i - 2] : x1, y0 = i ? o.p[i - 1] : y1, m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * k * 2)); for (let j = 0; j <= m; j++) { const a = Math.floor((x0 + (x1 - x0) * j / m) * k), b = Math.floor((y0 + (y1 - y0) * j / m) * k); g.fillRect(Math.round(a / k * N), Math.round(b / k * N), Math.ceil(N / k), Math.ceil(N / k)); } } }
      else if (o.t === 'trait' || o.t === 'gomme') { if (o.t === 'gomme') g.globalCompositeOperation = 'destination-out'; g.strokeStyle = g.fillStyle = o.c; g.lineWidth = o.e * N; g.lineCap = g.lineJoin = 'round'; const i = Math.max(0, depuis - 2); g.beginPath(); g.moveTo(o.p[i] * N, o.p[i + 1] * N); if (o.p.length - i <= 2) g.lineTo(o.p[i] * N + 0.01, o.p[i + 1] * N); for (let j = i + 2; j < o.p.length; j += 2) g.lineTo(o.p[j] * N, o.p[j + 1] * N); g.stroke(); }
      else if (o.t === 'cire' || o.t === 'aqua' || o.t === 'aero' || o.t === 'doigt' || o.t === 'or') this.tampons(o, depuis);
      else if (o.t === 'remplir') this.remplir(o);
      else if (o.t === 'etampe') { g.font = `${o.e * N * 0.85}px "Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ETAMPES[o.i], o.x * N, o.y * N); }
      else if (o.t === 'texte') { let h = o.e * N * 0.55; g.textAlign = 'center'; g.textBaseline = 'middle'; do g.font = `900 ${h}px Nunito, system-ui, sans-serif`; while (g.measureText(o.s).width > N * 0.54 && (h *= 0.92) > 10); g.lineJoin = 'round'; g.lineWidth = h * 0.16; g.strokeStyle = /^#(f|e|d)/i.test(o.c) ? '#111318' : '#ffffff'; g.strokeText(o.s, o.x * N, o.y * N); g.fillStyle = o.c; g.fillText(o.s, o.x * N, o.y * N); }
      g.restore();
    }
    // outils à matière : on pose de petites touches le long du geste
    tampons(o, depuis) {
      const g = this.g, R = Math.max(3, o.e * N * (o.t === 'aero' ? 1.5 : o.t === 'doigt' ? 1.1 : 0.62)), pas = Math.max(1.5, R * (o.t === 'cire' ? 0.3 : o.t === 'doigt' ? 0.18 : 0.22));
      const touche = (x, y, dx, dy) => {
        if (o.t === 'cire') { g.fillStyle = o.c; for (let k = 0; k < 14; k++) { const a = grain(x + k, y) * 6.283, r = Math.sqrt(grain(x, y + k)) * R; if (grain(x + k * 3, y - k) < 0.2) continue; g.globalAlpha = 0.45 + grain(k, x) * 0.5; const q = R * (0.12 + grain(y, k) * 0.2); g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, q, q); } }
        else if (o.t === 'aqua' || o.t === 'aero') { const d = g.createRadialGradient(x, y, 0, x, y, R), a = o.t === 'aqua' ? 0.2 : 0.055; d.addColorStop(0, rgba(o.c, a)); d.addColorStop(o.t === 'aqua' ? 0.75 : 0.4, rgba(o.c, a * 0.7)); d.addColorStop(1, rgba(o.c, 0)); g.fillStyle = d; g.fillRect(x - R, y - R, R * 2, R * 2); }
        else if (o.t === 'or') { const v = grain(Math.floor(x / 7), Math.floor(y / 7)); g.fillStyle = v < 0.25 ? '#9a6a12' : v < 0.6 ? '#e0a526' : v < 0.9 ? '#ffd968' : '#fffbe0'; g.beginPath(); g.arc(x + (grain(x, y) - 0.5) * R * 0.3, y + (grain(y, x) - 0.5) * R * 0.3, R * 0.8, 0, 7); g.fill(); g.fillStyle = '#fff8d0'; if (v > 0.7) g.fillRect(x + (v - 0.85) * R * 4, y + (grain(x, 3) - 0.5) * R, 2.5, 2.5); }
        else if (dx || dy) { g.globalAlpha = 0.45; g.beginPath(); g.arc(x, y, R, 0, 7); g.save(); g.clip(); g.drawImage(g.canvas, x - R - dx, y - R - dy, R * 2, R * 2, x - R, y - R, R * 2, R * 2); g.restore(); }
      };
      for (let i = depuis; i < o.p.length; i += 2) { const x1 = o.p[i] * N, y1 = o.p[i + 1] * N; if (!i) { touche(x1, y1, 0, 0); continue; } const x0 = o.p[i - 2] * N, y0 = o.p[i - 1] * N, m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / pas)), dx = (x1 - x0) / m, dy = (y1 - y0) / m; for (let j = 1; j <= m; j++) touche(x0 + dx * j, y0 + dy * j, dx, dy); }
      g.globalAlpha = 1;
    }
    remplir(o) {
      const d = this.g.getImageData(0, 0, N, N), a = new Uint32Array(d.data.buffer), x0 = Math.min(N - 1, Math.floor(o.x * N)), y0 = Math.min(N - 1, Math.floor(o.y * N)), v = parseInt(o.c.slice(1), 16), neuf = ((255 << 24) | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
      const m = Peinture.masque(), i0 = (y0 * N + x0) * 4, ref = [0, 1, 2, 3].map(k => d.data[i0 + k]); if (a[y0 * N + x0] === neuf || !m[y0 * N + x0]) return;
      const pareil = i => { const j = i * 4; return m[i] && a[i] !== neuf && Math.abs(d.data[j + 3] - ref[3]) < 110 && (ref[3] < 20 || Math.abs(d.data[j] - ref[0]) + Math.abs(d.data[j + 1] - ref[1]) + Math.abs(d.data[j + 2] - ref[2]) < 90); };
      const pile = [y0 * N + x0];
      while (pile.length) { let i = pile.pop(); if (!pareil(i)) continue; const y = Math.floor(i / N) * N; while (i > y && pareil(i - 1)) i--; let h = false, b = false; for (; i < y + N && pareil(i); i++) { a[i] = neuf; if (y > 0) { const p = pareil(i - N); if (p && !h) pile.push(i - N); h = p; } if (y < N * (N - 1)) { const p = pareil(i + N); if (p && !b) pile.push(i + N); b = p; } } }
      this.g.putImageData(d, 0, 0);
    }
    // Dessous (contour, lueur) et dessus (brillant, étoiles), à demi-taille et refaits au plus 3 fois par seconde : le trait reste fluide dans le casque.
    couches() {
      const n = N / 2, f = this.fini, neuve = () => { const c = document.createElement('canvas'); c.width = c.height = n; return c; }, [sil, sous, sur] = this.mag ||= [neuve(), neuve(), neuve()], q = sil.getContext('2d', { willReadFrequently: true }), a = sous.getContext('2d'), b = sur.getContext('2d');
      const teinte = c => { q.globalCompositeOperation = 'copy'; q.drawImage(this.encre, 0, 0, n, n); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, n, n); }, anneau = r => { for (let i = 0; i < 16; i++) a.drawImage(sil, Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r); };
      a.clearRect(0, 0, n, n); b.clearRect(0, 0, n, n); const v = q.createLinearGradient(n * 0.25, n * 0.2, n * 0.75, n * 0.8);
      if (f === 3) ['#e8384f', '#f08a24', '#ffd23f', '#25a55f', '#2f7de1', '#8a4be0', '#ff6fb5'].forEach((c, i) => v.addColorStop(i / 6, c)); else if (f >= 4) ['#9a6a12', '#ffd968', '#c98a16', '#fff3b8', '#e0a526', '#9a6a12'].forEach((c, i) => v.addColorStop(i / 5, c));
      if (f >= 2) { teinte('rgba(20,15,50,.9)'); a.save(); a.shadowColor = 'rgba(20,15,50,.55)'; a.shadowBlur = 12; a.shadowOffsetX = 5; a.shadowOffsetY = 9; a.drawImage(sil, 0, 0); a.restore(); }
      teinte(f >= 3 ? v : '#1b2347'); anneau(f >= 3 ? 9 : 5.5); teinte('#ffffff'); anneau(f >= 3 ? 4.5 : 3);
      if (f >= 2) { const l = b.createLinearGradient(0, n * 0.2, 0, n * 0.75); l.addColorStop(0, 'rgba(255,255,255,.42)'); l.addColorStop(0.45, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(15,10,45,.3)'); b.drawImage(sil, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = l; b.fillRect(0, 0, n, n); b.globalCompositeOperation = 'source-over'; }
      if (f >= 3) {                                                           // étoiles posées sur le bord du dessin
        const d = q.getImageData(0, 0, n, n).data, plein = (x, y) => d[(y * n + x) * 4 + 3] > 90, l = []; for (let y = 8; y < n - 8; y += 6) for (let x = 8; x < n - 8; x += 6) if (plein(x, y) && (!plein(x - 6, y) || !plein(x + 6, y) || !plein(x, y - 6) || !plein(x, y + 6))) l.push([x, y]);
        const pose = []; l.sort((p, w) => grain(p[0], p[1]) - grain(w[0], w[1])); for (const p of l) { if (pose.length >= (f >= 4 ? 16 : 9)) break; if (pose.every(w => Math.hypot(w[0] - p[0], w[1] - p[1]) > 34)) pose.push(p); }
        b.fillStyle = '#fff'; b.strokeStyle = f >= 4 ? '#c98a16' : '#8a4be0'; b.lineWidth = 1.6; for (const [x, y] of pose) { const t = 7 + grain(y, x) * 8; b.beginPath(); for (let i = 0; i < 8; i++) { const k = i % 2 ? t * 0.28 : t, w = i * Math.PI / 4; b.lineTo(x + Math.cos(w) * k, y + Math.sin(w) * k); } b.closePath(); b.fill(); b.stroke(); }
      }
    }
    etiquette(r) {
      if (!this.mains.length) return; const x = 0.5 * N, y = 0.862 * N, l = 330, h = 46, m = this.mains, reste = m.length - 3, t = m.slice(0, 3).join(', ') + (reste > 0 ? ` +${reste}` : '');
      r.fillStyle = '#fff6e3'; r.strokeStyle = this.fini >= 4 ? '#c98a16' : '#d42a35'; r.lineWidth = 3; r.beginPath(); r.roundRect(x - l / 2, y - h / 2, l, h, 7); r.fill(); r.setLineDash([7, 5]); r.stroke(); r.setLineDash([]); r.fillStyle = '#1b2347'; r.textAlign = 'center'; r.textBaseline = 'middle'; r.font = '900 27px Nunito, system-ui, sans-serif'; r.fillText('Merci ' + t, x, y + 1, l - 20);
    }
    static masque() { if (!this.m) { const c = toile(), g = c.getContext('2d'); forme(g); g.fill(); const d = g.getImageData(0, 0, N, N).data; this.m = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) this.m[i] = d[i * 4 + 3] > 100 ? 1 : 0; } return this.m; }
    // image finale : tissu + encre + plis. Rend true si elle a changé.
    compose() {
      const h = performance.now(), magie = this.fini && this.ops.length; if (!this.sale && !(magie && this.magieV !== this.version && h - this.magieT > 330)) return false; if (this.sale) this.version++; this.sale = false; this.fond(); if (magie && (!this.mag || h - this.magieT > 330)) { this.couches(); this.magieT = h; this.magieV = this.version; } const r = this.r; r.clearRect(0, 0, N, N); r.save(); forme(r); r.fillStyle = this.couleur; r.fill(); r.clip(); if (magie) r.drawImage(this.mag[1], 0, 0, N, N); r.drawImage(this.encre, 0, 0); if (magie) r.drawImage(this.mag[2], 0, 0, N, N); this.etiquette(r);
      const fonce = parseInt(this.couleur.slice(1, 3), 16) < 70, om = fonce ? 'rgba(255,255,255,' : 'rgba(20,25,60,';
      let d = r.createLinearGradient(0.2 * N, 0, 0.8 * N, 0); d.addColorStop(0, om + '.16)'); d.addColorStop(0.16, om + '0)'); d.addColorStop(0.84, om + '0)'); d.addColorStop(1, om + '.16)'); r.fillStyle = d; r.fillRect(0, 0, N, N);
      r.strokeStyle = om + '.22)'; r.lineWidth = 3; for (const s of [-1, 1]) { r.beginPath(); r.moveTo((0.5 + s * 0.285) * N, 0.12 * N); r.quadraticCurveTo((0.5 + s * 0.255) * N, 0.24 * N, (0.5 + s * 0.275) * N, 0.4 * N); r.stroke(); }
      r.setLineDash([7, 6]); r.beginPath(); r.moveTo(0.22 * N, 0.915 * N); r.quadraticCurveTo(0.5 * N, 0.94 * N, 0.78 * N, 0.915 * N); r.stroke(); r.setLineDash([]);
      r.lineWidth = 15; r.beginPath(); r.moveTo(0.36 * N, 0.06 * N); r.quadraticCurveTo(0.5 * N, 0.17 * N, 0.64 * N, 0.06 * N); r.stroke(); r.restore(); forme(r); r.lineWidth = 4; r.strokeStyle = fonce ? '#4a5070' : '#56608a'; r.stroke(); if (this.poch) r.drawImage(this.poch.carton, 0, 0); return true;
    }
  }
  Object.assign(window, { Peinture, PEINTURE: { N, ETAMPES, PALETTE, TISSUS, TAILLES, MAGIE: ['Dessin', 'Contour', 'Relief', 'Arc-en-ciel', 'Or'], NIVEAUX, NOMS, POCHOIRS, NB_FORMES, pochoirPermis, image } });
})();
