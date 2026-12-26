/* Le mini Paint : mêmes dessins dans le casque, à l'écran du live et chez le collègue. */
(function () {
  const N = 768, ETAMPES = ['❤️', '⭐', '⚜️', '🍁', '❄️', '🔥', '👑', '🦫', '🦌', '🍟', '🏒', '⛄', '😂', '😎', '🎁', '💀'];
  const PALETTE = ['#111318', '#ffffff', '#e8384f', '#f08a24', '#ffd23f', '#25a55f', '#17b1c4', '#2f7de1', '#1b2f8f', '#8a4be0', '#ff6fb5', '#8a5230', '#f2b48c', '#9aa3b5'];
  const TISSUS = ['#ffffff', '#1c1f2b', '#d42a35', '#1f5fd0', '#ffc9dd', '#25a55f', '#ffd23f', '#8d95a8'];
  const TAILLES = [0.01, 0.024, 0.055];
  const NIVEAUX = [
    { nom: 'Dessin d’enfant', min: 0, outils: ['cire', 'gomme'] },
    { nom: 'Bande dessinée', min: 10, outils: ['trait', 'pixel', 'remplir', 'etampe', 'texte', 'photo', 'cire', 'gomme'] },
    { nom: 'Peinture', min: 100, outils: ['aqua', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'photo', 'cire', 'gomme'] },
    { nom: 'Réaliste', min: 500, outils: ['aero', 'doigt', 'aqua', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'photo', 'cire', 'gomme'] },
    { nom: 'Chef-d’œuvre', min: 1000, outils: ['or', 'aero', 'doigt', 'aqua', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'photo', 'cire', 'gomme'] }];
  const NOMS = { cire: 'Crayon de cire', trait: 'Feutre', pixel: 'Pixels', aqua: 'Pinceau', aero: 'Aérographe', doigt: 'Estomper', or: 'Feuille d’or', remplir: 'Remplir', etampe: 'Étampe', texte: 'Écrire', photo: 'Photo', gomme: 'Effacer' };
  // hasard stable : le même dessin donne les mêmes grains sur tous les écrans
  const grain = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const rgba = (c, a) => `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${a})`;
  // la photo suit le niveau : bande dessinée, peinture, vraie photo
  const filtrees = new Map();
  function filtre(i, f) {
    if (f >= 3) return i; const cle = i.src + f; if (filtrees.has(cle)) return filtrees.get(cle);
    const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), m = Math.min(i.naturalWidth, i.naturalHeight), a = [(i.naturalWidth - m) / 2, (i.naturalHeight - m) / 2, m, m];
    if (f === 2) { const p = document.createElement('canvas'); p.width = p.height = 64; p.getContext('2d').drawImage(i, ...a, 0, 0, 64, 64); g.imageSmoothingQuality = 'high'; g.drawImage(p, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data; for (let k = 0; k < 2600; k++) { const x = Math.floor(grain(k, 1) * n), y = Math.floor(grain(k, 2) * n), j = (y * n + x) * 4; g.fillStyle = `rgba(${d[j]},${d[j + 1]},${d[j + 2]},.75)`; g.save(); g.translate(x, y); g.rotate(grain(x >> 5, y >> 5) * 3); g.beginPath(); g.ellipse(0, 0, 9, 3, 0, 0, 7); g.fill(); g.restore(); } }
    else { g.drawImage(i, ...a, 0, 0, n, n); const d = g.getImageData(0, 0, n, n), s = d.data, l = k => s[k] * 0.3 + s[k + 1] * 0.59 + s[k + 2] * 0.11, L = new Float32Array(n * n); for (let k = 0; k < n * n; k++) L[k] = l(k * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, b = k * 4, bord = x > 1 && y > 1 && x < n - 2 && y < n - 2 ? Math.abs(L[k + 2] - L[k - 2]) + Math.abs(L[k + 2 * n] - L[k - 2 * n]) : 0; for (let q = 0; q < 3; q++) s[b + q] = bord > 70 ? 15 : Math.min(255, Math.round(s[b + q] / 64) * 64 + 10); } g.putImageData(d, 0, 0); }
    filtrees.set(cle, c); return c;
  }
  const images = new Map();
  function image(u, pret) { let i = images.get(u); if (!i) { i = new Image(); i.attente = []; i.onload = () => { i.ok = true; i.attente.splice(0).forEach(f => f()); }; i.src = u; images.set(u, i); } if (!i.ok && pret && !i.attente.includes(pret)) i.attente.push(pret); return i.ok ? i : null; }
  const toile = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  // silhouette du t-shirt, en 0-1
  function forme(g) {
    const p = (x, y) => [x * N, y * N]; g.beginPath(); g.moveTo(...p(0.36, 0.06)); g.quadraticCurveTo(...p(0.5, 0.17), ...p(0.64, 0.06)); g.lineTo(...p(0.76, 0.1)); g.quadraticCurveTo(...p(0.8, 0.115), ...p(0.825, 0.15)); g.lineTo(...p(0.975, 0.38)); g.lineTo(...p(0.85, 0.465)); g.lineTo(...p(0.775, 0.37)); g.lineTo(...p(0.78, 0.94)); g.quadraticCurveTo(...p(0.5, 0.965), ...p(0.22, 0.94)); g.lineTo(...p(0.225, 0.37)); g.lineTo(...p(0.15, 0.465)); g.lineTo(...p(0.025, 0.38)); g.lineTo(...p(0.175, 0.15)); g.quadraticCurveTo(...p(0.2, 0.115), ...p(0.24, 0.1)); g.closePath();
  }
  class Peinture {
    constructor() { this.encre = toile(); this.g = this.encre.getContext('2d', { willReadFrequently: true }); this.rendu = toile(); this.r = this.rendu.getContext('2d'); this.couleur = '#ffffff'; this.ops = []; this.sale = true; this.version = 0; this.refait = () => this.tout(this.ops, this.couleur); }
    tout(ops, couleur) { this.ops = ops.map(o => ({ ...o, p: o.p && o.p.slice() })); this.couleur = couleur; this.g.clearRect(0, 0, N, N); for (const o of this.ops) this.dessine(o, 0); this.sale = true; }
    ajoute(o) {
      if (o.t === 'suite') { const d = this.ops[this.ops.length - 1]; if (!d?.p) return; const i = d.p.length; d.p.push(...o.p); this.dessine(d, i); }
      else { const c = { ...o, p: o.p && o.p.slice() }; this.ops.push(c); this.dessine(c, 0); }
      this.sale = true;
    }
    dessine(o, depuis) {
      const g = this.g; g.save();
      if (o.t === 'pixel') { g.fillStyle = o.c; const k = Math.max(16, Math.round(1 / Math.max(0.0208, o.e))); for (let i = Math.max(0, depuis - 2); i < o.p.length; i += 2) { const x1 = o.p[i], y1 = o.p[i + 1], x0 = i ? o.p[i - 2] : x1, y0 = i ? o.p[i - 1] : y1, m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * k * 2)); for (let j = 0; j <= m; j++) { const a = Math.floor((x0 + (x1 - x0) * j / m) * k), b = Math.floor((y0 + (y1 - y0) * j / m) * k); g.fillRect(Math.round(a / k * N), Math.round(b / k * N), Math.ceil(N / k), Math.ceil(N / k)); } } }
      else if (o.t === 'trait' || o.t === 'gomme') { if (o.t === 'gomme') g.globalCompositeOperation = 'destination-out'; g.strokeStyle = g.fillStyle = o.c; g.lineWidth = o.e * N; g.lineCap = g.lineJoin = 'round'; const i = Math.max(0, depuis - 2); g.beginPath(); g.moveTo(o.p[i] * N, o.p[i + 1] * N); if (o.p.length - i <= 2) g.lineTo(o.p[i] * N + 0.01, o.p[i + 1] * N); for (let j = i + 2; j < o.p.length; j += 2) g.lineTo(o.p[j] * N, o.p[j + 1] * N); g.stroke(); }
      else if (o.t === 'cire' || o.t === 'aqua' || o.t === 'aero' || o.t === 'doigt' || o.t === 'or') this.tampons(o, depuis);
      else if (o.t === 'remplir') this.remplir(o);
      else if (o.t === 'etampe') { g.font = `${o.e * N * 0.85}px "Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ETAMPES[o.i], o.x * N, o.y * N); }
      else if (o.t === 'texte') { let h = o.e * N * 0.55; g.textAlign = 'center'; g.textBaseline = 'middle'; do g.font = `900 ${h}px Nunito, system-ui, sans-serif`; while (g.measureText(o.s).width > N * 0.54 && (h *= 0.92) > 10); g.lineJoin = 'round'; g.lineWidth = h * 0.16; g.strokeStyle = /^#(f|e|d)/i.test(o.c) ? '#111318' : '#ffffff'; g.strokeText(o.s, o.x * N, o.y * N); g.fillStyle = o.c; g.fillText(o.s, o.x * N, o.y * N); }
      else if (o.t === 'photo') { const i = image(o.u, this.refait), r = o.e * N / 2; if (i) { g.beginPath(); g.arc(o.x * N, o.y * N, r, 0, 7); g.save(); g.clip(); const q = filtre(i, o.f ?? 4), l = q.naturalWidth || q.width, h = q.naturalHeight || q.height, c = Math.min(l, h); g.drawImage(q, (l - c) / 2, (h - c) / 2, c, c, o.x * N - r, o.y * N - r, r * 2, r * 2); g.restore(); g.lineWidth = r * 0.07; g.strokeStyle = o.f >= 4 ? '#e0a526' : '#111318'; g.stroke(); } }
      g.restore();
    }
    // outils à matière : on pose de petites touches le long du geste
    tampons(o, depuis) {
      const g = this.g, R = Math.max(3, o.e * N * (o.t === 'aero' ? 1.5 : o.t === 'doigt' ? 1.1 : 0.62)), pas = Math.max(1.5, R * (o.t === 'cire' ? 0.3 : o.t === 'doigt' ? 0.18 : 0.22));
      const touche = (x, y, dx, dy) => {
        if (o.t === 'cire') { g.fillStyle = o.c; for (let k = 0; k < 14; k++) { const a = grain(x + k, y) * 6.283, r = Math.sqrt(grain(x, y + k)) * R; if (grain(x + k * 3, y - k) < 0.2) continue; g.globalAlpha = 0.45 + grain(k, x) * 0.5; const q = R * (0.12 + grain(y, k) * 0.2); g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, q, q); } }
        else if (o.t === 'aqua' || o.t === 'aero') { const d = g.createRadialGradient(x, y, 0, x, y, R), a = o.t === 'aqua' ? 0.2 : 0.055; d.addColorStop(0, rgba(o.c, a)); d.addColorStop(o.t === 'aqua' ? 0.75 : 0.4, rgba(o.c, a * 0.7)); d.addColorStop(1, rgba(o.c, 0)); g.fillStyle = d; g.fillRect(x - R, y - R, R * 2, R * 2); }
        else if (o.t === 'or') { const v = grain(Math.floor(x / 7), Math.floor(y / 7)); g.fillStyle = v < 0.25 ? '#9a6a12' : v < 0.6 ? '#e0a526' : v < 0.9 ? '#ffd968' : '#fffbe0'; g.beginPath(); g.arc(x + (grain(x, y) - 0.5) * R * 0.3, y + (grain(y, x) - 0.5) * R * 0.3, R * 0.8, 0, 7); g.fill(); g.fillStyle = '#fff8d0'; if (v > 0.7) g.fillRect(x + (v - 0.85) * R * 4, y + (grain(x, 3) - 0.5) * R, 2.5, 2.5); }
        else if (dx || dy) { g.globalAlpha = 0.45; g.beginPath(); g.arc(x, y, R, 0, 7); g.save(); g.clip(); g.drawImage(this.encre, x - R - dx, y - R - dy, R * 2, R * 2, x - R, y - R, R * 2, R * 2); g.restore(); }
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
    static masque() { if (!this.m) { const c = toile(), g = c.getContext('2d'); forme(g); g.fill(); const d = g.getImageData(0, 0, N, N).data; this.m = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) this.m[i] = d[i * 4 + 3] > 100 ? 1 : 0; } return this.m; }
    // image finale : tissu + encre + plis. Rend true si elle a changé.
    compose() {
      if (!this.sale) return false; this.sale = false; this.version++; const r = this.r; r.clearRect(0, 0, N, N); r.save(); forme(r); r.fillStyle = this.couleur; r.fill(); r.clip(); r.drawImage(this.encre, 0, 0);
      const fonce = parseInt(this.couleur.slice(1, 3), 16) < 70, om = fonce ? 'rgba(255,255,255,' : 'rgba(20,25,60,';
      let d = r.createLinearGradient(0.2 * N, 0, 0.8 * N, 0); d.addColorStop(0, om + '.16)'); d.addColorStop(0.16, om + '0)'); d.addColorStop(0.84, om + '0)'); d.addColorStop(1, om + '.16)'); r.fillStyle = d; r.fillRect(0, 0, N, N);
      r.strokeStyle = om + '.22)'; r.lineWidth = 3; for (const s of [-1, 1]) { r.beginPath(); r.moveTo((0.5 + s * 0.285) * N, 0.12 * N); r.quadraticCurveTo((0.5 + s * 0.255) * N, 0.24 * N, (0.5 + s * 0.275) * N, 0.4 * N); r.stroke(); }
      r.setLineDash([7, 6]); r.beginPath(); r.moveTo(0.22 * N, 0.915 * N); r.quadraticCurveTo(0.5 * N, 0.94 * N, 0.78 * N, 0.915 * N); r.stroke(); r.setLineDash([]);
      r.lineWidth = 15; r.beginPath(); r.moveTo(0.36 * N, 0.06 * N); r.quadraticCurveTo(0.5 * N, 0.17 * N, 0.64 * N, 0.06 * N); r.stroke(); r.restore(); forme(r); r.lineWidth = 4; r.strokeStyle = fonce ? '#4a5070' : '#56608a'; r.stroke(); return true;
    }
  }
  Object.assign(window, { Peinture, PEINTURE: { N, ETAMPES, PALETTE, TISSUS, TAILLES, NIVEAUX, NOMS, image } });
})();
